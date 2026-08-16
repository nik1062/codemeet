# DESIGN.md — Linear Aesthetic System for CodeMeet AI

> **Design System Context**: Applied to CodeMeet AI (Real-time Collaborative Technical Interview & AI Anti-Cheat Platform).
> **Aesthetic Archetype**: Sleek Modern Dark / Developer Studio Tooling (Inspired by Linear.app & Raycast).

---

## 1. Design Philosophy & Vision

CodeMeet AI should feel like a high-precision developer tool built for professionals — fast, focused, tactile, and ultra-crisp.
- **Dark-First Elegance**: Deep obsidian backgrounds with subtle translucent glass panels and micro-borders (1px subtle strokes).
- **High Information Density**: Precise typography, tight spacing, compact data displays, inline keyboard shortcuts (`⌘K`, `Ctrl+Enter`), and status indicators.
- **Intentional Accent Accents**: Electric Indigo/Violet (`#6366F1`) and Cyan (`#06B6D4`) primary accents, reserving high-contrast colors strictly for system signals (Emerald for clean test runs, Crimson for paste-burst/anomaly alerts).
- **Subtle Motion & Tactility**: Smooth micro-transitions (`150ms ease-out`), soft hover glows, subtle noise textures, and zero unnecessary visual fluff.

---

## 2. Color System Tokens

```css
:root {
  /* Surface & Background Spectrum (Linear Obsidian Slate) */
  --bg-app: #08090C;
  --bg-surface: #0F1015;
  --bg-surface-elevated: #161821;
  --bg-surface-hover: #1E202D;
  --bg-glass: rgba(15, 16, 21, 0.75);

  /* Border Tokens */
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-medium: rgba(255, 255, 255, 0.16);
  --border-focused: rgba(99, 102, 241, 0.5);

  /* Brand Accents */
  --accent-primary: #6366F1;       /* Linear Indigo */
  --accent-primary-hover: #4F46E5;
  --accent-cyan: #06B6D4;          /* Secondary Glow */
  --accent-glow: rgba(99, 102, 241, 0.25);

  /* System Status Signals */
  --signal-success: #10B981;       /* Pass / Clean */
  --signal-warning: #F59E0B;       /* Low Anomaly / Rechecking */
  --signal-danger: #EF4444;        /* Paste Burst / Tab Switch Flag */
  --signal-info: #3B82F6;         /* Informational */

  /* Neutral Text Spectrum */
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;
  --text-disabled: #475569;
}
```

---

## 3. Typography & Micro-Layout System

- **Primary Font Family**: `'Inter'`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif` (Clean, geometric, high legibility).
- **Monospace Font Family**: `'JetBrains Mono'`, `'Fira Code'`, `'DM Mono'`, `monospace` (For code editors, terminal logs, timestamps, keyboard shortcut keys).

### Type Scale & Hierarchy
- **Headline Display**: `24px` | SemiBold (`600`) | Tracking `-0.02em`
- **Section Heading**: `16px` | Medium (`500`) | Tracking `-0.01em`
- **Body Standard**: `14px` | Regular (`400`) | Line Height `1.5`
- **Caption / Meta**: `12px` | Regular (`400`) | Text Muted (`--text-secondary`)
- **Code / Mono**: `13px` | Regular (`400`) | Line Height `1.6`

---

## 4. Key Component Specifications

### 4.1 Buttons & Trigger Controls
- **Primary Button**: Background `--accent-primary`, color `#FFFFFF`, border-radius `6px`, font-size `13px` medium, padding `8px 16px`, shadow `0 0 12px var(--accent-glow)`. Hover: `--accent-primary-hover`.
- **Secondary / Outline Button**: Background `--bg-surface-elevated`, border `1px solid --border-medium`, color `--text-primary`, border-radius `6px`, padding `8px 16px`. Hover: `--bg-surface-hover`.
- **Icon / Ghost Button**: Background `transparent`, color `--text-secondary`, padding `6px`, border-radius `6px`. Hover: color `--text-primary`, background `--bg-surface-hover`.

### 4.2 Cards & Surface Containers
- **Standard Panel Card**: Background `--bg-surface`, border `1px solid --border-subtle`, border-radius `10px`, padding `20px`.
- **Glassmorphism Backdrop**: `backdrop-filter: blur(12px)`, background `--bg-glass`, border `1px solid --border-subtle`.
- **Active / Focused Card**: Border transitions to `--border-focused` with subtle inset shadow.

### 4.3 Inputs, Form Controls & Sliders
- **Text Input / Dropdown**: Background `--bg-app`, border `1px solid --border-subtle`, border-radius `6px`, color `--text-primary`, padding `10px 14px`, font-size `13px`. Focus: border `--border-focused`, shadow `0 0 0 2px var(--accent-glow)`.
- **Status Badges & Telemetry Pills**: Inline pill with font-size `11px` mono, border-radius `20px`, padding `2px 8px`, background `rgba(signal, 0.15)`, border `1px solid rgba(signal, 0.3)`.

### 4.4 Code Editor & Terminal Environment
- **Monaco / CodeMirror Container**: Dark background matching `--bg-app`, line numbers `--text-muted`, active line highlight `rgba(255, 255, 255, 0.03)`.
- **User Presence Cursors**: Vibrant inline cursor flag with collaborator's name (e.g., `#06B6D4` for Interviewer cursor, `#8B5CF6` for Candidate cursor).
- **Execution Terminal Dock**: Top border `1px solid --border-subtle`, header bar background `--bg-surface`, monospace output with stdout in `--text-secondary` and errors in `--signal-danger`.

---

## 5. Anti-Cheat Telemetry & Signal Rules

- **Copy Framing Rule**: All AI anomaly detection UI components MUST display the official assistive disclaimer:
  > *"Assistive Telemetry Signal — Not an Automated Final Verdict."*
- **Visual Alert Levels**:
  - **Clean Telemetry**: Subtle green dot (`--signal-success`) + text *"Normal typing cadence"*.
  - **Paste-Burst Flag**: Amber/Red badge (`--signal-danger`) with timestamp link e.g. `[14:22] Paste-burst (+38 lines)` without interrupting session flow.
  - **Focus Loss**: Subdued tag e.g. `[Tab Switch: 3s]` logged silently to report.

---

## 6. Implementation Rule for AI Agents (Cursor, Claude, Bolt, v0)

When generating frontend components for CodeMeet AI using this `DESIGN.md`:
1. **Always apply the obsidian slate palette** (`--bg-app: #08090C`, `--bg-surface: #0F1015`).
2. **Use 6px/8px border-radii** for buttons and inputs; **10px/12px** for outer panel containers. Never use rounded pill shapes (`border-radius: 9999px`) for functional rectangular buttons.
3. **Keep padding compact and high-density** (developer tool aesthetic, avoid excessive whitespace).
4. **Use JetBrains Mono / DM Mono** for code lines, timestamps, terminal outputs, and metrics.
5. **Ensure all modal dialogs and dropdowns use glassmorphism blur** (`backdrop-filter: blur(12px)`).
