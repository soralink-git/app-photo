<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/36751992-f5ad-4242-983d-d13fab46ab0e

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Validation

Use `npm ci` for reproducible installs, `npm run lint` for TypeScript, `npm test` for regression tests, and `npm run build` for production output in `dist/`.

Batch results retain compressed masks rather than full-resolution canvases. Images are decoded one at a time for export or editing. Brush undo stores only alpha values, with a 64 MiB history budget and at most 20 snapshots. Batch processing continues when switching workspace modes.
