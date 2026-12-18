export const attachBehaviorTracker = (editor, sessionId) => {
  if (!editor) return;

  const telemetryData = {
    keystrokeTimings: [],
    largePasteEvents: [],
  };

  let lastKeyTime = Date.now();
  
  // Listen for key presses to calculate cadence
  const keydownListener = editor.onKeyDown((e) => {
    const now = Date.now();
    const timeDiff = now - lastKeyTime;
    telemetryData.keystrokeTimings.push({ key: e.code, timeDiff });
    lastKeyTime = now;
  });

  // Listen for large paste events
  const pasteListener = editor.onDidPaste((_e) => {
    // Monaco's paste event payload usually has a range. We can estimate size by text length if available, 
    // but onDidPaste provides range. Let's just record the event. 
    // Alternatively, listen to model content changes to check for large insertions.
  });

  // A better way to detect large pastes is through ModelContentChanged
  const contentChangeListener = editor.onDidChangeModelContent((e) => {
    e.changes.forEach(change => {
      // If the change is a large insertion (e.g., > 50 characters)
      if (change.text && change.text.length > 50) {
        telemetryData.largePasteEvents.push({
          timestamp: Date.now(),
          length: change.text.length,
          range: change.range
        });
      }
    });
  });

  // Periodically send telemetry data silently
  const intervalId = setInterval(() => {
    if (telemetryData.keystrokeTimings.length > 0 || telemetryData.largePasteEvents.length > 0) {
      const payload = {
        sessionId,
        timestamp: Date.now(),
        data: { ...telemetryData }
      };

      // Clear the arrays after preparing payload
      telemetryData.keystrokeTimings = [];
      telemetryData.largePasteEvents = [];

      // Stub sending telemetry to backend
      fetch(`/api/sessions/${sessionId}/telemetry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }).catch(() => {
        // Silently fail if endpoint doesn't exist (stubbed)
      });
    }
  }, 10000); // Send every 10 seconds

  // Return a cleanup function
  return () => {
    keydownListener.dispose();
    if (pasteListener) pasteListener.dispose();
    contentChangeListener.dispose();
    clearInterval(intervalId);
  };
};
