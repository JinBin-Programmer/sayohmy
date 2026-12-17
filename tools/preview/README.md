# Premium template previews (v3)
The storefront uses the real template screenshots in `shop/thumbs-v3-verified/<en|ms|zh>/<id>.jpg`, not legacy thumbnails. Before screenshots are captured, the card displays an intentional lightweight placeholder and the live preview still works. The generated `shop/preview-posters.js` inventory prevents requests for missing screenshots; commit it together with the captured images.

From the repository root, with Node.js 22+ and Google Chrome installed:
```sh
node tools/preview/capture.mjs --lang=en --id=chat  # test one
node tools/preview/capture.mjs --lang=en           # all 30 English
node tools/preview/capture.mjs                     # all 90: English, Malay, Chinese
```
This opens a separate temporary headless Chrome profile; it does not use personal tabs, accounts, cookies or your normal profile. It starts its own temporary loopback web server. It writes only successful screenshots into shop/thumbs-v3-verified. Inspect the images before committing them; the script returns an error if any capture fails. Set CHROME to the browser executable if it is not at a standard path.

The shared scene map is shop/preview-scenes.js. Each live card opens the actual current template with its existing preview-mode query parameter and locale, shows the opening scene then its highlight, and displays the localized description and price. Only one preview frame is active at once. On touch or keyboard, press the preview button. Escape closes it. Reduced motion disables automatic hover and scene changes. The normal Demo and Use this links remain available.

After reviewing the local images, commit them on a named branch (not detached HEAD) and push to your redesign branch. Legacy videos are unchanged in the video section; regenerate those separately if desired.

## QA / recovery
Older unverified screenshots in shop/thumbs-v3 are deliberately ignored. The fixed capture script verifies HTTP status, schema, locale, preview step and initialized data before writing to the new folder. Keep the old folder separate; it is not needed for the new cards.

```sh
node --test tools/test/local-server.test.mjs
node tools/test/localhost.test.mjs
node tools/test/templates.mjs
node tools/test/templates.mjs --audit
```
The optional audit checks all 30 highlights in English, Malay and Chinese on 390px mobile and 1440px desktop viewports (180 cases), including horizontal overflow and runtime errors. These are smoke checks, not a substitute for visual review or payment testing.

## Local visual QA report (desktop and mobile)

The visual runner uses a clean Chromium context and the loopback-only QA server.
It blocks every external request (including Google Fonts), mocks the read-only
order endpoints and refuses all other API requests. No actual payments, orders,
recipient messages or publishing requests are made; screenshots use synthetic data.

Install Playwright once from the project directory (no package lock or browser
download required when Chrome is already installed):

```sh
npm install --no-save --no-package-lock playwright
node tools/test/visual-qa.mjs --lang=en --viewport=mobile --out="$(mktemp -d)/qa"
node tools/test/visual-qa.mjs --out="$(mktemp -d)/qa"
```

The first command run checks four mobile page flows. The default run checks
English, Malay and Chinese at 390 and 1440 pixels (24 page/flow cases). It captures
the homepage, search/favorites/live-preview and recommendations, the editor,
gift envelope, countdown, QR sample, dashboard and tutorial. Open the printed
`report.html` path in Chrome to inspect screenshots and errors, or share
`report.json` for debugging. Use `--templates` to add all 180 template highlight
cases, or `--list` to see the inventory without starting Chrome.

If Chrome lives elsewhere, set `CHROME_PATH` to its executable, for example
`CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.
The runner reports unexecuted cases as not run and exits nonzero if Chrome does
not start or a case fails. Passing automated checks is not a substitute for
examining the rendered screenshots or testing production payment/hosting.
External fonts are disabled, so review actual typography separately in a normal
browser. Use the capture tool above to populate real storefront posters once
Chrome is working.

```sh
node tools/test/media-assets.mjs            # image HTTP responses + file signatures
node tools/test/media-assets.mjs --videos   # also verify video URLs; no video playback
node tools/test/localhost.test.mjs          # HTTP, JavaScript syntax, 360 HTML exports
```
