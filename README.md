# Rally Tally – voice test

A test page for hands-free ping pong scoring. It listens for four spoken commands
and runs the speech recognition entirely on the phone. There is no cloud service,
API key or account.

| Say            | Does                     |
| -------------- | ------------------------ |
| "left point"   | +1 for the left side     |
| "right point"  | +1 for the right side    |
| "left cancel"  | removes left's last point (also "left undo")   |
| "right cancel" | removes right's last point (also "right undo") |

You can switch the words to "red / black" in Settings.

## Hosting

The page lives in `site/` and is deployed to GitHub Pages by `.github/workflows/pages.yml`
on every push to `main` (Settings › Pages › Source must be set to "GitHub Actions").
`tools/worker.src.js` is the unbundled worker source; rebuild it with
`npx esbuild tools/worker.src.js --bundle --format=esm --minify --external:node:* --outfile=site/worker.js`
after `npm i @sherpaw/kws esbuild`.

## Other ways to put it online (it must be HTTPS)

Safari only allows the microphone on https:// pages, so the folder must be hosted.
Any static host works, because no special server headers are needed. For example:

- **Netlify Drop**: go to app.netlify.com/drop and drag the `site` folder onto the page.
  You get an https link straight away.
- **GitHub Pages**: push the folder to a repository and enable Pages.
- **Cloudflare Pages**: upload the folder as a direct upload.

Opening `index.html` straight from disk won't work, because the browser blocks
the worker and the microphone on file:// pages.

## Testing on the iPhone

1. Open the link in Safari and wait for "Ready" (the first load downloads about 18 MB,
   which is cached after that).
2. Tap **Start listening** and allow the microphone.
3. Put the phone on the table edge or next to the net, and play.
4. Whenever you say a command and nothing happens, tap **Missed one** to track the hit rate.
5. Try **Sensitivity** Low, Normal and High to balance missed calls against false points.

## What's inside

- `index.html`: the page (score, game rules, wake lock, read-back, test log)
- `worker.js`: keyword spotter running in a Web Worker (sherpa-onnx via `@sherpaw/kws`, Apache-2.0)
- `mic-worklet.js`: microphone capture
- `prebuilt/kws.wasm`: sherpa-onnx compiled to WebAssembly
- `model/`: sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20 (Apache-2.0, k2-fsa),
  with the int8 encoder to keep the download small

Commands are written as phonemes (for example LEFT = `L EH1 F T`), using the model's
`en.phone` dictionary. New words can be added the same way.
