# ShopWorx Cellwise dashboards — gesture navigation POC

Replace only this dashboard folder under `packages/dashboards/`. Do not replace the whole monorepo.

## Gesture rules
1. Open palm held steady: activate/pause gesture control.
2. Pointing Up: move the on-screen cursor using the index fingertip.
3. Thumbs Up: select/focus the card under the cursor.
4. Thumbs Down: clear the selection/focus.
5. Victory: reset selection and restore the dashboard overview.
6. Next: while active, swipe an open palm horizontally toward the viewer's left to move Downtime → Production → Quality → Downtime.
7. Previous: swipe an open palm horizontally toward the viewer's right to move in reverse order.

## Install
- Back up the original folder.
- Extract this ZIP and replace the matching folder under `packages/dashboards/`.
- Keep the main ShopWorx monorepo, `packages/dashboard-viewer`, and all other dashboards unchanged.
- From the monorepo root, run `pnpm install` only if dependencies need installation. Then run the usual Infinity/dashboard-viewer startup command used by your project.
- Open the app on localhost or HTTPS, allow camera permission, and click **Start Gesture Control**.
- MediaPipe Tasks Vision JS/WASM and model assets currently load from public CDN URLs. Internet access is required at startup. `.task` model copies are included under `public/models/`, but the current component does not yet reference those local copies.
- Logs appear in browser DevTools Console (`F12`) with prefix `[GesturePOC]`, not the VS Code terminal.

## Validation notes
This is a prototype and has not been run inside your actual ShopWorx monorepo here. It changes browser presentation/routes only; it does not control PLCs or machinery. Horizontal swipe thresholds may need camera-specific calibration. Confirm the app route pattern `/d/<dashboard-slug>/` in your environment before a CEO demo.
