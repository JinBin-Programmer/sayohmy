# Premium template previews (v3)
The storefront uses the real template screenshots in `shop/thumbs-v3/<en|ms|zh>/<id>.jpg`, not legacy thumbnails. Before screenshots are captured, the card displays an intentional lightweight placeholder and the live preview still works.

From the repository root, with Node.js 22+ and Google Chrome installed:
```sh
node tools/preview/capture.mjs --lang=en --id=chat  # test one
node tools/preview/capture.mjs --lang=en           # all 30 English
node tools/preview/capture.mjs                     # all 90: English, Malay, Chinese
```
This opens a separate temporary headless Chrome profile; it does not use personal tabs, accounts, cookies or your normal profile. It starts its own temporary local web server; port 8001 may remain running. It writes only successful screenshots into shop/thumbs-v3. Inspect the images before committing them; the script returns an error if any capture fails. Set CHROME to the browser executable if it is not at a standard path.

The shared scene map is shop/preview-scenes.js. Each live card opens the actual current template with its existing preview-mode query parameter and locale, shows the opening scene then its highlight, and displays the localized description and price. Only one preview frame is active at once. On touch or keyboard, press the preview button. Escape closes it. Reduced motion disables automatic hover and scene changes. The normal Demo and Use this links remain available.

After reviewing the local images, commit them on a named branch (not detached HEAD) and push to your redesign branch. Legacy videos are unchanged in the video section; regenerate those separately if desired.
