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

## Default local engine: BiRefNet Lite

BiRefNet Lite is now selected by default, using the MIT-licensed `studioludens/birefnet-lite-512` ONNX conversion. Its internal analysis runs at 512×512; masks are resized to the working photo dimensions, so exports retain the device-adapted output size. This is not native 4K model inference. The original 1024×1024 ONNX conversion exceeded browser memory in testing.

First use downloads the roughly 183 MB fp32 model; subsequent model loads use the browser cache when available. Photos stay local. If BiRefNet fails, the app reports the fallback and uses the existing local IMG.LY engine. RMBG remains selectable for comparison. The inactive Transformers model is disposed before switching to the other one. Model attribution is in `THIRD_PARTY_NOTICES.md`.

`npm run test:ai` checks BiRefNet by default and reports sample mask IoU against the generated example’s reference mask. Set `AI_ENGINE=rmbg` for comparison. To test a real local photo, set `AI_IMAGE_PATH` to its path; no IoU is calculated without a reference annotation. These checks do not prove superiority across all photos.
