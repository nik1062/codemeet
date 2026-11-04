/**
 * CodeMeet AI - Behavioral Telemetry Tracker V2
 * 
 * Based on research:
 * - Kundu et al. (IEEE IJCB 2024): Keystroke Dynamics Against Academic Dishonesty in the Age of LLMs.
 * 
 * HARD PRIVACY REQUIREMENT:
 * Never stores typed characters. Records ONLY:
 * - key category ('letter', 'digit', 'backspace', 'enter', 'whitespace', 'other')
 * - timestamps
 * - lengths and line numbers
 */

export const categorizeKey = (e) => {
  const code = e?.code || e?.browserEvent?.code || '';
  if (code === 'Backspace' || code === 'Delete') return 'backspace';
  if (code === 'Enter' || code === 'NumpadEnter') return 'enter';
  if (code === 'Space' || code === 'Tab') return 'whitespace';
  if (/^Key[A-Z]$/.test(code)) return 'letter';
  if (/^Digit[0-9]$/.test(code) || /^Numpad[0-9]$/.test(code)) return 'digit';
  return 'other';
};

export const attachBehaviorTrackerV2 = (editor, sessionId, getSocket = null) => {
  if (!editor) return () => {};

  let eventQueue = [];
  let lastPasteLength = 0;
  const BATCH_INTERVAL_MS = 3000; // Flush every 3 seconds

  const queueEvent = (event) => {
    eventQueue.push(event);
  };

  // 1. Keydown Timing & Category
  const keydownListener = editor.onKeyDown((e) => {
    queueEvent({
      type: 'key',
      action: 'down',
      category: categorizeKey(e),
      timestamp: Date.now()
    });
  });

  // 2. Keyup Timing & Category
  const keyupListener = editor.onKeyUp((e) => {
    queueEvent({
      type: 'key',
      action: 'up',
      category: categorizeKey(e),
      timestamp: Date.now()
    });
  });

  // 3. DOM Paste listener for precise character length (without saving text)
  const domNode = editor.getDomNode();
  const handlePaste = (e) => {
    try {
      const text = e.clipboardData?.getData('text') || '';
      lastPasteLength = text.length;
      queueEvent({
        type: 'paste',
        timestamp: Date.now(),
        length: text.length
      });
    } catch {
      // Ignore clipboard read errors
    }
  };

  if (domNode) {
    domNode.addEventListener('paste', handlePaste, true);
  }

  // 4. Monaco Paste Fallback
  const pasteListener = editor.onDidPaste ? editor.onDidPaste(() => {
    // If DOM paste already captured this paste event within last 50ms, avoid double counting
    const now = Date.now();
    const recentPaste = eventQueue.find(
      ev => ev.type === 'paste' && (now - ev.timestamp) < 50
    );
    if (!recentPaste && lastPasteLength > 0) {
      queueEvent({
        type: 'paste',
        timestamp: now,
        length: lastPasteLength
      });
    }
  }) : null;

  // 5. Model Content Changes (insert / delete lengths, line, line boundaries)
  const contentChangeListener = editor.onDidChangeModelContent((e) => {
    const now = Date.now();
    e.changes.forEach((change) => {
      const insertLength = change.text ? change.text.length : 0;
      const deleteLength = change.rangeLength || 0;
      const line = change.range?.startLineNumber || 1;
      const isLineBoundary = change.text ? (change.text.includes('\n') || change.text.includes('\r')) : false;

      queueEvent({
        type: 'content_change',
        timestamp: now,
        insertLength,
        deleteLength,
        line,
        isLineBoundary
      });
    });
  });

  // 6. Tab / Window Visibility Changes (focus losses)
  const handleVisibilityChange = () => {
    queueEvent({
      type: 'visibility',
      timestamp: Date.now(),
      state: document.hidden ? 'hidden' : 'visible'
    });
  };

  const handleBlur = () => {
    queueEvent({
      type: 'visibility',
      timestamp: Date.now(),
      state: 'hidden'
    });
  };

  const handleFocus = () => {
    queueEvent({
      type: 'visibility',
      timestamp: Date.now(),
      state: 'visible'
    });
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('blur', handleBlur);
  window.addEventListener('focus', handleFocus);

  // 7. Batch Flush Pipeline
  const flushBatch = () => {
    if (eventQueue.length === 0) return;

    const batch = [...eventQueue];
    eventQueue = [];

    const payload = {
      sessionId,
      events: batch,
      timestamp: Date.now()
    };

    let sentViaSocket = false;
    const socket = typeof getSocket === 'function' ? getSocket() : getSocket;

    if (socket && socket.connected) {
      try {
        socket.emit('telemetry:batch', payload);
        sentViaSocket = true;
      } catch {
        sentViaSocket = false;
      }
    }

    if (!sentViaSocket) {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const token = localStorage.getItem('accessToken');
      fetch(`${apiBase}/sessions/${sessionId}/telemetry/v2`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      }).catch(() => {
        // Silently ignore network failures to avoid interrupting interview
      });
    }
  };

  const intervalId = setInterval(flushBatch, BATCH_INTERVAL_MS);

  // Return cleanup function
  return () => {
    keydownListener.dispose();
    keyupListener.dispose();
    if (pasteListener) pasteListener.dispose();
    contentChangeListener.dispose();
    if (domNode) domNode.removeEventListener('paste', handlePaste, true);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('blur', handleBlur);
    window.removeEventListener('focus', handleFocus);
    clearInterval(intervalId);
    flushBatch(); // Send remaining queued events
  };
};
