# ShopWorx Cellwise Production Dashboard — Gesture POC

This is a replacement copy of `cellwise-production-dashboard` based on the ZIP you supplied. It preserves the original Vue dashboard files and adds `src/components/GestureDashboardControl.vue`.

## What is included
- Laptop webcam capture (video is hidden; no person image is shown on the dashboard).
- MediaPipe Pose Landmarker as the person-presence gate, and MediaPipe Gesture Recognizer for hand landmarks/static gesture labels.
- A status panel that reports person/hand/gesture state and logs `[GesturePOC] ...` messages in the **browser DevTools console**.
- Eight gesture intents: open palm activate/pause; pointing pointer/dwell focus; pinch select; push forward focus; pull back overview; thumbs-up zoom in; thumbs-down zoom out; victory reset.
- Cooldown and transition checks for pinch and command gestures.

## Important honest limitations before a CEO demo
This is a **prototype integration**, not a verified production-ready gesture system. Gesture model labels and pose depth vary with camera position/lighting. Push/pull is a heuristic based on pose depth and should be calibrated in your room. Browser code cannot write directly to the VS Code integrated terminal; logs appear in the browser DevTools console. The dashboard's chart components may not support native data-range zoom, so thumbs up/down scales the selected visual element instead of changing the underlying chart query. Pinch dispatches a click and highlights the target under the pointer; test it against your actual UI before presenting.

## Install / run
1. Back up the existing folder and replace it with this folder's contents (do not replace the whole ShopWorx monorepo).
2. From the **main monorepo root**, use the repository's existing package manager and install process. Do not install dependencies from this folder in isolation because it depends on workspace packages such as `@shopworx/ui-components`.
3. Start the same dashboard/viewer command you normally use.
4. Open the Cellwise Production Dashboard route in Chrome/Edge.
5. Allow camera permission, click **Start Gesture Control**, and stand facing the camera. Internet access is needed on first start because MediaPipe JS/WASM and model files are loaded from public CDNs.
6. Open DevTools Console (F12) to see `[GesturePOC]` logs. The camera video itself remains hidden.

## Gestures
- Open palm: hold ~0.9 sec to toggle active/paused.
- Pointing up: move the pointer; dwell ~1.2 sec over a `.v-card` to focus it.
- Pinch: thumb + index fingertips close to select/click under pointer.
- Push forward: heuristic pose-depth movement to focus current target.
- Pull back: heuristic pose-depth movement to restore overview when focused.
- Thumbs up/down: scale the selected card up/down in bounded steps.
- Victory: reset scale and restore all cards.

## Known POC constraints
- The supplied project uses a legacy Vue 2 / webpack toolchain. The component imports MediaPipe Tasks Vision dynamically from a CDN with `webpackIgnore`; verify this in the actual monorepo browser build.
- Browser camera access requires HTTPS or localhost.
- The control overlay is visible, but camera preview is not.
- The eight gesture labels are not all native built-ins: pinch, push/pull and pointing dwell use custom landmark/motion logic.
- Gesture actions only affect dashboard presentation, not machines or production controls.
- Test on the target laptop, distance, lighting and PPE/gloves before any public demo.
