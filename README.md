# NoorCut Studio

Photo editor with browser-based background removal, an optional Hugging Face cloud engine, batch processing, and PNG/WebP/JPEG/ZIP exports.

## Start locally

Requires a recent Node.js version compatible with Vite 8.

1. Run `npm ci`.
2. Run `npm run dev`.
3. Open http://localhost:3000.

No Gemini API key is needed for the implemented background-removal engines. Local engines download their runtime and models from external CDNs; first use requires an internet connection. Cloud mode requires explicit permission for this session before photos can be sent to the third-party Hugging Face space.

## Workspace

- Pause and cancellation take effect between photos. An inference already running must finish; cancellation discards that pending result and keeps earlier completed images. Resume a paused batch or restart its remaining images after cancellation.
- Batch results retain compressed masks. Images are decoded individually for export and editing. Brush history stores alpha only, with a 64 MiB budget and at most 20 snapshots.
- Input resolution adapts to device memory and screen size: up to 1536px on low-memory devices, 2048px on small screens or medium-memory devices, and 4096px on desktops. These are processing/export limits, not a guarantee that every mobile device can load every model.
- **Save project** stores one project in IndexedDB in the current browser: photo, edited mask, layers, settings, and custom background. A new save replaces the previous one. Use **Resume saved project** after reopening the app at the same origin. Browser data deletion/private browsing may remove saved projects. Saving is manual; the batch queue is not persisted.

## Validation

`npm run lint` checks TypeScript. `npm test` runs unit regressions. `npm run build` creates production files in `dist/`.

Browser integration checks can simulate the AI runtime to test queue controls, privacy consent, project persistence, reprocessing, and downloads. Simulated checks do not measure actual matting quality. Real model checks should include fine hair, transparent objects, difficult foreground/background contrast, and the target mobile devices. Record actual engine/fallback and inspect edges at 100% zoom.

## Browser and real-model checks

With the dev server running, use `npm run test:browser` for simulated integration checks and `npm run test:ai` for a real local inference on the generated cup example. The real check verifies that the mask contains both foreground and background; it does not certify edge quality on real-world photos. Set `AI_ENGINE=imgly` to check the second local engine. Both need external model downloads. Set `BROWSER_PATH` to an installed Chrome/Chromium executable outside the default Windows location, and optionally `APP_URL` to a running dev server. The browser tests use an isolated temporary browser profile.
