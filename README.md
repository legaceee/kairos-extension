# Kairos Focus Timer Extension: Walkthrough & Guide

**Kairos** is a modern, distraction-free Chrome extension timer designed for professionals. It implements a premium **Nordic Charcoal & Sage** aesthetic, supports background session timing, and periodically updates motivational/philosophical quotes in the background or during focus sessions based on user configuration.

---

## 🎨 Design System & Visual Palette

We intentionally avoided generic colors, standard progress bars, and cluttered interfaces in favor of a clean, premium, utility-first layout:

*   **Palette**:
    *   `Primary Background`: Deep charcoal (`#0C0E10`) for screen immersion.
    *   `Card Background`: Sleek, dark slate (`#15171A`) with thin borders.
    *   `Focus Accent`: Soft sage green (`#A8C3A0`) with a gentle, glowing state indicator.
    *   `Reset/Destructive Action`: Muted terracotta rose (`#E29B9B`).
    *   `Typography`: High-contrast main headers (`#E3E5E8`), slate-muted subtext (`#8A8E95`), and monospaced tabular digits (`JetBrains Mono`) to avoid flickering layouts.
*   **Aesthetic Details**:
    *   **Smooth Slide-Over settings panel** mimicking a high-end native application.
    *   **Custom stylized input controls** including range sliders, iOS-inspired toggles, and customized dropdown select arrows.
    *   **Gorgeous Quote Crossfade** using transition properties that blend quotes seamlessly.
    *   **Interactive Ring Progress** that accurately maps SVG arc strokes based on elapsed session percentages.
    *   **Melting Ice Visualization** representing ice cubes that melt dynamically and float/bob inside a custom SVG glass beaker, with rising melted water levels.

---

## ✨ Features Added

### 1. Floatable Standalone Window
Standard extension popups close instantly when you click outside of them. To make the timer stay open and movable, we added a **Float Window** feature:
*   Click the **Pop-out icon** in the top-right header.
*   It launches the timer in a dedicated, compact standalone popup window (`356px x 505px`).
*   This window can be dragged anywhere, resized, and will remain active on your desktop as an ambient focus companion.
*   The float button automatically hides when you are already running in float mode.

### 2. Melting Ice Visual Theme
For an organic, calming focus visualization, you can toggle the **Melting Ice** theme:
*   Open the **Settings panel** and change the **Visual Theme** dropdown from *Minimal Ring* to *Melting Ice*.
*   When active, the circular timer is replaced by a translucent glass containing three floating ice cubes.
*   As the timer runs:
    *   The water level in the glass increases.
    *   The three ice cubes shrink and dissolve sequentially at different intervals (Cube 1 melts during 100%–60% progress, Cube 2 during 80%–30%, and Cube 3 during 50%–0%).
    *   While the timer is active, a subtle floating/bobbing micro-animation is applied to each cube to bring the glass to life.

---

## ⚙️ Project Architecture & File Mapping

All extension code resides in the root directory `c:\watchext`:

1.  [`manifest.json`](file:///c:/watchext/manifest.json): Extension configuration under Manifest V3 detailing service workers, page popups, and permission settings (`storage`, `alarms`, `notifications`).
2.  [`background.js`](file:///c:/watchext/background.js): Keep-alive timing daemon that controls Chrome Alarm notifications and schedules background quote swaps.
3.  [`quotes.js`](file:///c:/watchext/quotes.js): Database containing selected philosophical quotes from Seneca, Aurelius, James Clear, John Carmack, etc.
4.  [`popup.html`](file:///c:/watchext/popup.html): Structural markup containing the digital countdown layout and slide-in configuration drawer.
5.  [`popup.css`](file:///c:/watchext/popup.css): Typography, dark palette variables, switch controls, slider configurations, progress rings, and animations.
6.  [`popup.js`](file:///c:/watchext/popup.js): Direct control script synchronizing clicks, storage properties, active ticking calculations, and transitions.
7.  [`icons/icon.svg`](file:///c:/watchext/icons/icon.svg): Scalable SVG extension icon.

---

## 🚀 How to Install and Run the Extension

Follow these steps to load **Kairos** into your local Google Chrome browser:

1.  Open **Google Chrome** and navigate to `chrome://extensions/`.
2.  In the top-right corner, enable the **"Developer mode"** toggle switch.
3.  In the top-left corner, click the **"Load unpacked"** button.
4.  Select the project directory: `c:\watchext`.
5.  Once loaded, click the Extension puzzle icon in Chrome's toolbar and pin **Kairos** to your browser panel.

> [!TIP]
> **Quick Testing Tip:** To test the quote rotation quickly, open the Settings panel and select the **"Every 15 Seconds (Demo)"** option in the Quote Frequency dropdown. Start the timer, and watch the quotes transition beautifully as the seconds tick down.

---

## 🔒 State Synchronization & Integrity
Chrome extensions close popup panels when users click outside the layout, which normally kills JavaScript execution. To prevent timers from resetting:
*   We use `chrome.storage.local` to store the timer state.
*   The background script manages state updates and creates a high-priority Chrome Alarm when a session starts.
*   If Chrome terminates the service worker to save resources, it automatically wakes it up when the alarm fires to dispatch a desktop alert.
*   When the popup is re-opened, it immediately fetches the updated state, calculates exactly how much time remains based on relative timestamps, and smoothly resumes ticking.

