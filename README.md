# Say Oh My! · 告白网页（by JIN TECH SOLUTION）

Customers pick a template, edit all text, swap photos and add music, all with a live phone preview. **Export** produces **one standalone HTML file**, with photos and music embedded, that can be hosted anywhere or sent directly.

Plain HTML/CSS/JS, no backend, no build step.

## Run locally

The editor fetches template files, so it must be opened over http (double-clicking `index.html` won't preview):

```sh
./serve.sh            # order page: http://localhost:8000   editor: http://localhost:8000/editor.html
```

To put the editor online for customers, drag this whole folder onto Netlify Drop / Vercel / GitHub Pages.

## Folder structure

```
jins_tech_solution/
├── index.html              Order page (front page: samples, template videos, pricing, QR, WhatsApp order)
├── guide.html              How-to guide: 9 steps with real editor screenshots + the tutorial video (linked from the shop menu and the editor)
├── editor.html             Editor
├── shop/
│   ├── config.js           Prices, WhatsApp number, payee name: edit here
│   ├── promo-<en|zh|ms>.mp4 The 1-minute promo behind "Watch" (+ .jpg poster)
│   ├── videos/<en|zh|ms>/  One video per template for the "See each template in action" row and the guide (+ .jpg posters)
│   ├── guide/<en|zh|ms>/   Screenshots for guide.html
│   └── duitnow-qr.png      Your TNG / DuitNow QR (you add this)
├── p/                      Customers' private pages (p/random-code.html)
├── _headers, robots.txt    Keep p/ out of search engines
├── editor/
│   ├── editor.css
│   ├── editor.js           Template picker, auto-generated form, preview, autosave, save/open project
│   ├── build.js            Template + shared files + data → one HTML (preview and export share this path; locked: the editor preview gets only a PREVIEW ribbon, a locked export the full watermark)
│   ├── video.js            Checks videos; compresses big ones in the browser (≤60s, ≤12MB, MP4)
│   ├── mascot.js           小糯 (Mochi), used in the editor and on the website
│   └── mascot.css
├── i18n/                   Translations: <lang>.ui.js (shop + editor) and <lang>.page.js (inside the customer's page). Generated, see Languages
├── tools/i18n/             Translation sources (tr/<lang>.json) + the script that checks and builds i18n/ (not published)
├── legal.html              Terms, refund and privacy policy (zh / en)
├── shared/
│   ├── runtime.js          Used by every template: read data, languages, names, escaping, dates, music box, confetti (JTS.fx)
│   └── runtime.css         Music on/off button + confetti layer
├── templates/
│   ├── registry.js         List of templates shown in the editor
│   ├── chat/               告白 · Late Night Chat (lock-screen notification → typed chat with photos/videos → reply buttons)
│   ├── jar/                纪念日 · Memory Jar (draw paper stars from a glowing jar, one memory each)
│   ├── balloons/           生日 · Balloon Party (pop balloons for wish cards, then the finale)
│   ├── confession/         1. 告白 · Written in the Stars (light stars → heart constellation → night turns to dawn)
│   │   ├── schema.js       Field definitions + zh/en defaults
│   │   └── index.html      The page itself (runs standalone using the defaults)
│   ├── anniversary/        2. 纪念日 · Anniversary Timeline (tear a ticket, live day counter, polaroids develop)
│   ├── proposal/           3. 求婚 · The Ring Box (velvet box opens; both buttons say yes; gold seal)
│   ├── birthday/           4. 生日 · Birthday Surprise (poke the gift 3×, blow out number candles, party)
│   ├── apology/            5. 道歉 · The Little Rain Cloud (promises lighten the rain; rainbow + make-up coupon)
│   ├── longdistance/       6. 异地恋 · Miles Apart (airmail, boarding pass, countdown, two time zones, paper planes)
│   ├── reasons/            7. 理由 · Reasons I Love You (swipeable poster-card deck)
│   ├── story/              8. 照片故事 · Our Love Story (3-2-1 film countdown, story-style chapters, end credits)
│   ├── festival/           9. 情人节/520/七夕 · Scratch Card (three themes in one; scratch to reveal)
│   ├── letter/            10. 情书 · The Love Letter (wax seal with initials, handwriting, "received" stamp)
│   ├── farewell/          告别 · The Farewell Board (colleague's last day: a cork board of everyone's sticky notes, then paper planes)
│   ├── thanks/            感谢 · The Thank-You Bouquet (each tap adds a flower and a reason; the bouquet gets tied with a bow)
│   └── congrats/          恭喜 · Congratulations! (party popper, a medal for graduation / new job / promotion / exams / new home / new business, everyone's cheers)
└── serve.sh
```

## Occasions and devices

- `templates/registry.js` lists the templates and the occasions (告白, 生日, 纪念日…). Each `schema.js` has `occasions: [...]`, and a template can belong to several. The website and editor filter by these.
- The editor preview has a phone / tablet / desktop switch. Every template should look right on all three.
- The website (`index.html`) has a 全定制 (full custom) section that opens WhatsApp with the customer's request; its wording is in `shop/config.js` under `custom`.

## Order codes (how selling works)

**Drafts and payment (current flow).** A customer taps **💾 Save draft** in the editor: the server creates an *unpaid* code locked to that template and stores only words and choices (`draft:<code>`; photos, videos and uploaded songs are stripped, client- and server-side). Unpaid codes and drafts expire 60 days after the last save; new codes are capped at 15 per IP per day. The draft shows in `jts_admin` as 未付款 · 草稿 with the names; after checking the transfer, press **确认已付款** (invitations: choose RM29 / RM49). The customer's editor checks every 30 s and unlocks by itself (no watermark, **Put it online** allowed; `publish.js` refuses unpaid codes). Entering the code on another device restores the draft (words only; photos already on that device are kept) before payment, and the full published page afterwards. Codes made directly in `jts_admin` (开一个新码) are paid from the start.

**One order code = one page.** Customers can type their code in the **"🔑 Have an order code?" box on the front page**: a code already locked to a template opens the editor with their latest saved work; a new code asks them to pick a template first (every "Use this" button then carries the code, and the editor confirms before locking it). A code looks like `ABC-DEF-GHJ` (9 characters, can't be guessed). It locks to the template it is first used on, and from then on the customer can edit that page as often as they like, change names, export again and update the online link. Their work is saved under the code, so typing the code (or opening `…/editor?c=ABC-DEF-GHJ`) on any phone or computer brings everything back. A second page needs a second code.

### Manual orders (DuitNow / TNG QR, WhatsApp)

Before you start: in `shop/config.js` set your WhatsApp number, prices and payee name, and save your QR screenshot as `shop/duitnow-qr.png`.

1. The customer makes their page for free in the editor. The preview shows a small PREVIEW ribbon; Export asks for a code.
2. They fill in the order form on the front page, scan your QR to pay, and tap the green button, which opens WhatsApp with their order pre-filled. They attach the receipt.
3. You double-click **`../jts_admin/index.html`** (only on your Mac). Choose the plan (and the template from their WhatsApp message, optional), add a note (their name / phone), press **开一个新码**, then **复制回复** and send it. The reply includes the code and a link that unlocks automatically.
4. The customer opens the link (or types the code under "Unlock · order code") and taps **🌐 Put it online** for their private `for.sayohmy.com/…` link. No files go back and forth.
5. **全部订单** in the admin lists every order (manual and Stripe) straight from the server, with status (unused / template locked / online), details (link, opened / said yes, last saved) and **作废** for refunds (deletes the code, the saved work and the online page).

`jts_admin/admin-token.js` holds the admin password. `./publish.sh` creates it the first time (and sets the same value as the Cloudflare secret `ADMIN_TOKEN`). Don't share or upload it; if it leaks, run `./publish.sh admin` to make a new one.

### How it's stored (Cloudflare KV `PAGES_KV`, free)

- `ord:<code>`: the order (plan, template once locked, the page's random 9-character `slug`, note, source). Kept forever. Its KV metadata lets the admin list everything in one call.
- No separate copy of the customer's editor work is stored (option B, to halve storage): the published page (`page:<slug>`) already contains the whole project in `window.JTS_DATA` (text, photos, videos, music, look). `GET /api/project?c=<code>` streams that page back as-is and the editor pulls the project out of it, so entering the code on any device restores the last **published** version with no re-uploading. Changes that aren't published yet stay only on that device (the line under the order code says so). Older versions wrote `proj:<code>`; nothing writes it any more.
- `page:<slug>`: the hosted page, gzipped in the browser with its link-preview tags already added. Kept 1 year from the last update.
- `ckt:<code>` → the open Stripe Checkout page for that code (1 hour), so a second tap reuses it.

Server code (`functions/api/`, shared helpers in `lib/server.js`):

- `order.js`: `POST {code}` returns the order, page link, expiry, opened / said yes, and when the work was last saved; `POST {code, bind: template}` locks an unused code to a template (an RM10 code can't lock to an invitation and vice versa).
- `project.js`: `GET ?c=code` returns the saved work; `POST` (multipart `code`, `tpl`, `data`) saves it. Only for the template the code is locked to.
- `publish.js`: puts the page online for that code; same code again = update, same link.
- `guests.js`: the RSVP list for an `rsvp` code.
- `admin.js`: for `jts_admin` only (needs `ADMIN_TOKEN`): `new`, `list`, `get`, `void`. It allows cross-origin requests because the admin page is a local file.
- `pay.js` / `checkout.js` / `stripe-webhook.js`: Stripe (below).

In the editor (`editor/editor.js`, section 订单码) each browser remembers the codes it has used in `localStorage` (`jts-codes`), including when it last synced with the server. On opening, it asks the server about the current template's code: if another device saved newer work, it loads that (keeping this device's draft as `backup:<template>` in IndexedDB); if this device has unsaved changes, it uploads them. Template cards with a code show "✓ Unlocked". A code used on a different template shows "Your code … is used for …" with a button to open that one.

Codes are checked by the server, so nobody can make their own. The export itself is still built in the browser, so a very technical person could remove the watermark from an export by hand; they still can't get a hosted link without a real code.

## Online payment (Stripe Checkout, optional)

With Stripe on, the editor shows **Pay RM10 now** (and **RM49 with RSVP list** on invitations). The customer's work is saved as a draft first (so the payment is tied to an order code), they pay on Stripe's hosted page (card, Link, and FPX / GrabPay / TNG if enabled under Stripe → Settings → Payment methods), and come back to the editor already unlocked. WhatsApp + QR keeps working alongside it as "Other ways to pay".

- `functions/api/checkout.js`: `POST {code, plan?}` opens a Checkout Session (MYR, code in `metadata` + `client_reference_id`; reused for 1 hour via `ckt:<code>` so double taps don't create two charges). `GET ?sid=` asks Stripe directly when the customer comes back and unlocks right away.
- `functions/api/stripe-webhook.js`: the source of truth. Verifies `Stripe-Signature` with `STRIPE_WEBHOOK_SECRET` (5-minute tolerance), and on `checkout.session.completed` / `checkout.session.async_payment_succeeded` with `payment_status: paid`, currency MYR and the right amount, marks the code paid (`markPaid` in `lib/server.js`, same as the admin "确认已付款" button). Paid orders show **Stripe** in the admin with a link to the session.
- `GET /api/pay` reports whether Stripe is on (`enabled`) and `mode` (`test` / `live`).

Setup: `./publish.sh stripe` (paste `sk_test_…`, then add the webhook `https://sayohmy.com/api/stripe-webhook` in Stripe and paste its `whsec_…`; both are stored as Cloudflare secrets). Go live by running it again with the `sk_live_…` key and the live webhook's secret. Turn off: `./publish.sh stripe off`.

Test locally with the functions: `npx wrangler@4 pages dev .dist --binding ADMIN_TOKEN=test --binding VIEW_URL=http://localhost:8789` after copying the site into `.dist` (the plain `./serve.sh` has no `/api`, so codes and the pay button don't work there). Add `STRIPE_SECRET_KEY=sk_test_… STRIPE_WEBHOOK_SECRET=whsec_…` to the bindings for payments; `STRIPE_API_BASE` can point at a fake Stripe for offline tests. Run the viewer with `cd viewer && npx wrangler@4 pages dev public --port 8789`, using the same `--persist-to` folder for both so they share the test KV.

## Connecting your own domain (sayohmy.com)

1. Buy it in Cloudflare: **Domain Registration → Register Domains** (Cloudflare sells at cost and sets up DNS for you).
2. **Workers & Pages → sayohmy → Custom domains → Set up a custom domain** → `sayohmy.com` (add `www.sayohmy.com` too).
3. **Workers & Pages → sayohmy-for-you → Custom domains** → `for.sayohmy.com` (customers' pages and QR codes).
4. In `publish.sh` set `DOMAIN="sayohmy.com"` and run `./publish.sh`. The link previews, sitemap, customer links (`VIEW_URL`) and the redirect on the customer-page site all switch to the new address.
5. Free email: **Email → Email Routing** → create `hello@sayohmy.com` → forward to your Gmail. Put it in `shop/config.js` (`email`).
6. `jts_admin` follows `DOMAIN` automatically (its address is written into `jts_admin/admin-token.js` on every publish).

Old `.pages.dev` addresses keep working, so links you already sent don't break. If you also buy `sayohmy.my`, add it as another custom domain on the `sayohmy` project.

## Before taking payments: `./publish.sh check`

Lists what's still missing: WhatsApp number, payee name, SSM number, contact email, the DuitNow/TNG QR image (`shop/duitnow-qr.png`), and (when logged in to Cloudflare) whether Stripe and the KV store are set up. Until Stripe is on, customers can still make pages for free and order on WhatsApp; you reply with a code from `jts_admin`.

## Shop page extras

- **"Make it yours" section**: tabs for Birthday / Balloons / Stars, with every "Look & style" option from the template's schema as chips; clicking one reloads the live sample with that option. Sample pages accept `?step=<step id>` and any `choice` field as a URL parameter (e.g. `?cake=chocolate&tiers=3`), demo pages only, never exported ones.
- **QR next to the hero phone** (desktop only): scan to open the current sample on your phone.
- **Promo video**: "▶ Watch the 1-min video" opens `shop/promo-en.mp4` or `shop/promo-zh.mp4` (made in `../mochi_promo`, re-encoded to 720p, ~2.7 MB each).
- Under the price cards, "RM10 nett. Here is what you get" lists the link, QR card, open/yes alerts, edits and no hidden fees.
- `404.html` is Cloudflare's not-found page; `publish.sh` also writes `sitemap.xml` and adds it to `robots.txt` on every deploy.

## Shop settings (`shop/config.js`)

- `plans`: the first plan is "make it yourself" (its button goes to the editor; the online price is `PRICE` in Cloudflare, so keep them equal). Other plans go to the WhatsApp order form.
- `reviews`: real customer reactions **with their permission**. The section stays hidden while it's empty.
- `seasons`: festival banner date ranges (`MM-DD` every year, `YYYY-MM-DD` for one year only, e.g. Qixi, which moves).
- `ssm`, `email`: shown in the footer and on `legal.html` (Terms, Refund, Privacy; HitPay asks for these when it reviews your site).
- Visitor stats: Cloudflare dashboard → Workers & Pages → sayohmy → Metrics → Web Analytics → Enable. It's free and uses no cookies, so no code is needed.

## Publishing (Cloudflare Pages, free)

```sh
./publish.sh                         # publish the whole site (after changing prices, templates, etc.)
./publish.sh online                  # list hosted customer pages
./publish.sh takedown <slug>         # take one down (the 9 characters at the end of its link)
./publish.sh admin                   # make a new jts_admin password
./publish.sh check                   # launch checklist
```

(`./publish.sh add / list / remove` still exist for the old way of hosting an exported file under `p/`, but customers now put pages online themselves with their code.)

The first time, it opens your browser to log in to Cloudflare (free account) and creates the `sayohmy` project. If someone else already has that name, Cloudflare gives you a slightly different address. Check the address the first publish prints, and update `PROJECT` / `SITE` at the top of `publish.sh` to match. It uploads only the website, never `README.md`, the scripts, or `jts_admin/`.

**Never upload `jts_admin/`.** It sits next to this folder on purpose.


## Data format

Each template has a `schema.js` that declares its fields. The editor generates the form from it, and the template uses its defaults:

```js
JTS.register({
  id: 'anniversary', version: 1,
  name: { zh: '纪念日时间线', en: 'Anniversary Timeline' },
  thumb: 'linear-gradient(...)',   // swatch on the template card
  music: 'box',                    // default music: none | box (built-in music box) | file
  steps: [{ id: 'cover', label: { zh: '票根', en: 'Ticket' } }, ...],   // preview jump points
  fields: [
    ...JTS.couple('cover'),          // your name, their name, how to refer to them (every template has these)
    { key: 'moments', step: 'timeline', type: 'list', max: 20,
      item: [ { key: 'date', type: 'date' }, { key: 'photo', type: 'image' }, ... ],
      default: [ ... ] },
  ],
});
```

Field types: `text` · `textarea` · `lines` (one item per line → array) · `date` · `number` · `select` (≤3 options show as buttons, more as a dropdown) · `image` (compressed JPG data URL) · `media` (photo or video; render with `JTS.media(src)` then call `JTS.hydrateMedia()`) · `list` (repeating group).
Any default may be `{ zh, en }` (follows the page language; other languages translate the `en` text, see Languages) or `{ she, he, they }` (follows how the recipient is referred to; e.g. 女朋友 / 男朋友 / 另一半). The two can nest. Fields the customer has already edited are kept when either changes.

**Names (gender-neutral)**: every template has `boy` = **the sender's name**, `girl` = **the recipient's name**, and `them` (`she` / `he` / `they`, default `they`) which only picks the few gendered lines. The keys are still called `boy` / `girl` because HitPay payment signatures and older drafts use them. `JTS.load()` sets `F.from` (sender) and `F.to` (recipient). Old drafts with the former `sender` field are converted automatically (`JTS.migrate`).

A customer project (= what `Save project` writes out as `.jts.json` = what gets injected into the exported HTML):

```json
{
  "template": "anniversary",
  "version": 1,
  "lang": "zh",
  "music": { "mode": "file", "src": "data:audio/mpeg;base64,...", "name": "song.mp3" },
  "fields": { "boy": "阿明", "girl": "小雨", "them": "they", "startDate": "2023-05-20", "moments": [ ... ] }
}
```

On export it's written into the page as `window.JTS_DATA = {...}`. Text the customer types is always escaped. Only two bits of markup are supported: `*word*` → highlight, and line breaks → `<br>`. `{to}` / `{from}` / `{boy}` / `{girl}` / `{role}` are replaced with the names.

## Look & style options

Every template has a "🎨 Look & style" group in the editor (right after the first group):

- **Colour theme**: 4–5 palettes per template (the festival template follows its festival's colours, so it only has the floating effect).
- **Floating in the air**: none / hearts / stars / sparkles / petals / snow / bubbles / confetti / fireflies (shared, in `shared/runtime.js` + `runtime.css`).
- **Template-specific**: birthday cake flavour, tiers, decoration and candles; balloon shape and colours; star colour and constellation shape: heart / star / infinity / ring / moon / diamond (confession); what's inside the jar; envelope, wax seal and writing paper (letter); ring stone, cut and band (proposal); chat wallpaper; photo filter (story); the little cloud's colour (apology).

To add an option, add a field with `type: 'choice'` and `step: 'look'` to the schema. Each option can have a `swatch` (CSS background) or `icon` (emoji), and optional `vars` (CSS variables set on `:root`). The chosen value is also set as `<html data-<key>="<value>">`, so template CSS can use `:root[data-paper="grid"] …`. Add `preview: '<step id>'` to jump the preview to that step when it changes. Then run `node tools/i18n/pack.mjs` and translate the new labels.

## Languages

11 languages: 简体中文, 繁體中文, English, Español, Português, Français, Deutsch, Bahasa Indonesia, Bahasa Melayu, 日本語, 한국어. The shop, editor and template demos follow the browser's language, and visitors can switch with the language menu (remembered in `jts-ui`). The **page language** (what the recipient sees) is chosen separately in the editor.

- Chinese and English are written directly in the code (`{ zh, en }`, `JTS.L('中', 'en')`, the `T` tables). Every other language is a dictionary **keyed by the English text**, so templates need no changes: `JTS.L` / `JTS.resolve` look the English sentence up and fall back to English (Traditional Chinese falls back to Simplified).
- Sentences with numbers or names use placeholders: `JTS.Lf('第 {n} 天', 'Day {n}', { n })`. Don't build sentences with `'Day ' + n`, because they can't be translated.
- An exported page carries only its own language's dictionary (`i18n/<lang>.page.js`, ~27 KB).
- Messages that customers send to you on WhatsApp (orders, custom requests) stay in English for non-Chinese languages, so you can always read them.
- Legal pages are Chinese / English only.

**Changing or adding text**: edit the Chinese/English in the code as usual, then run `node tools/i18n/pack.mjs` (Node 18+). It lists every new English sentence that still needs translating in each `tools/i18n/tr/<lang>.json`, checks that `{placeholders}`, line breaks and `*stars*` survived, and rebuilds `i18n/`. Untranslated sentences show in English until you add them.
**Adding a language**: add it to `JTS.LANGS` in `shared/runtime.js` (`base: 'zh'` for CJK-style layout, otherwise `'en'`), create `tools/i18n/tr/<lang>.json` (copy another one and translate the values), add a line to `WM_PILL` in `editor/build.js`, and run the script.

## 小糯 (the editor mascot)

A ball of mochi in the bottom-right corner of the editor. Its eyes follow the cursor and it blinks. It reacts when you enter both names ("阿明 ♥ 小雨，好配！"), change how the recipient is referred to, upload a photo, write a long message, or change templates. Leave it alone for 60 seconds and it falls asleep; tap it and it jumps and floats hearts. On export it throws confetti and says "送出去吧！祝你成功". On phones it ducks out of the way while you type. Its lines are in the `LINES` table in `editor/mascot.js`.

## Admin page online (sayohmy.com/admin)

The same admin page as `jts_admin/index.html`, served from the site so it works on a phone: approve DuitNow payments ("确认已付款"), make codes for Shopee / TikTok orders, see every order.

- **Login:** run `./publish.sh admin-link` on the Mac. It prints and copies `https://sayohmy.com/admin#t=<admin password>`; open it once on the phone and that browser stays logged in (the password is kept in that browser's local storage, never in the site's files; the part after `#` is never sent to the server and the page removes it from the address bar). You can also paste the password from `jts_admin/admin-token.js` into the login box.
- **Log out** with the button at the top right. If the phone is lost or the link leaks, `./publish.sh admin` makes a new password and every old login stops working.
- `_headers` keeps `/admin` out of search engines, uncached and not embeddable. The page itself holds no secrets; every action goes through `/api/admin`, which checks the 40-character password.
- Optional extra lock: Cloudflare Access (Zero Trust → Access → Applications → Self-hosted, domain `sayohmy.com`, path `admin`, policy "emails: your Gmail"). Cloudflare then asks for a one-time email code before the page even loads. Free for one person.

## Visitor numbers and a second lock on /admin (Cloudflare dashboard, one-time)

- **Web Analytics** (free, no cookie banner needed): Cloudflare dashboard → Workers & Pages → `sayohmy` → Metrics → Web Analytics → Enable. Visits, top pages (including the season pages such as `/deepavali`) and countries then appear there. Leave it off for `sayohmy-for-you`: those are customers' private pages.
- **Cloudflare Access on the admin page** (free up to 50 people): Zero Trust → Access → Applications → Add an application → Self-hosted. Domain `sayohmy.com`, path `admin`; add a second domain row for path `admin.html`. Policy: Allow, Include → Emails → your own email. Login method: One-time PIN. After that, opening `/admin` first asks for a code sent to your email, and then the admin password as usual. Don't protect `/api/admin` this way: the admin page already sends its password there.

## Which post sells (ref links) and the "Make one too" link

- **Ref links.** Give every post its own link: `sayohmy.com/?ref=tiktok1`, `?ref=ig-reel3`, `?ref=xhs2`… (letters, numbers, `-` and `_`, up to 24). `shared/ref.js` (loaded by the shop and the editor) keeps the latest ref on that phone for 30 days; without a ref it notes the site they came from (tiktok, instagram, facebook, xhs, google…). The order code then carries it as `src`: saved when the customer saves a draft (`draft.js`) or buys a bundle (`bundle.js`), and chosen by hand in admin for manual orders ("客人从哪里来"). Admin shows a 📣 pill on each order and a "where paid orders come from" line with counts and money per source; the CSV has the column too.
- **"✨ Make one too · Say Oh My!"** (`showCredit` in `shared/runtime.js`). On a published page, when the person receiving it reaches the end (`JTS.answer()`, after 4 seconds) or after 45 seconds, a small pill slides in at the top centre for 15 seconds, linking to the shop with `?ref=page-<template>`. Not shown to the sender (`?me`), to friends signing a group card, in previews, or when the sender unticks "Show a small Made with Say Oh My! link" in the editor's page settings (`data.credit = false`).

## Testing before every deploy

`./publish.sh` first runs `tools/test/templates.mjs` (about a minute, needs Node 22+ and Google Chrome; nothing to install). It opens every template in a hidden browser and fails the deploy if any of these break:

1. Every template in `templates/registry.js` loads with no JavaScript errors and shows text.
2. Templates with special interactions are played through to their last step (`FLOWS` at the top of the script: Date Night's "Something else", the ring box, the birthday gift and candles, the apology cloud, the vinyl, the festive packet). Add a line there when a new template has its own gesture.
3. "Opens at" locks a page before its time and not after.
4. No template uses a `<form>` submit button: the editor's preview frame is sandboxed without `allow-forms`, so a submit button does nothing there (handle the button's click and the input's Enter key instead).

Run it alone with `./publish.sh test`. In an emergency `SKIP_TEST=1 ./publish.sh` deploys without it.

## "Opens at" (countdown lock, every template)

In the editor's page settings the customer can set **Opens at** (date and time, saved as `data.openAt` in milliseconds, using the sender's time zone). Before that moment the published page shows a full-screen countdown ("A surprise is waiting for you", days / hours / minutes / seconds, the opening time in the visitor's language); at zero it rains confetti and shows "Open your surprise". It lives in `shared/runtime.js` (`lockUntil`), so every template gets it. The editor's preview never locks (`window.JTS_EDITOR`) unless the customer presses "Preview the countdown" (`window.JTS_SHOWLOCK`, 10 seconds).

## Adding a template

1. Copy a template folder and change the `id` in `schema.js`, the fields, and the page.
2. Keep the `<!-- JTS:DATA -->` marker in the page, followed by `runtime.js` → `schema.js` → your script.
3. Call `const F = JTS.load()` in the script to get every field. Handle `JTS.preview.step` so the preview can jump straight to that step.
4. Add one line to `templates/registry.js`.
5. For celebration effects, use `JTS.fx.burst(x, y, {colors, shapes})` / `JTS.fx.rain({...})`; shapes can be `rect` `dot` `heart` `star` `petal`.
6. **Pages that aren't between two people** (invitations, announcements): use `...JTS.names(step, {label, default}, {label, default})` instead of `JTS.couple(step)`. It relabels the two main names (groom / bride, parent 1 / parent 2…); they are still stored as `boy` / `girl` (see Names above). Set `tier: 'invite'` in the schema for the RM29 price group, `rsvp: true` if the page collects RSVPs (adds the RM49 button), and `share: { og, wa, qrTitle, qrLine, qrScan }` for the WhatsApp text, QR card and link-preview wording (`og: 'invite'` or `'news'`).

## Invitations & announcements (RM10; RSVP list RM49)

**Current pricing:** every template is RM10, invitations included (`PLANS.invite` = 10 in `lib/server.js`, the hidden `invite` plan in `shop/config.js`). The only extra is the RSVP list (`rsvp`, RM49, invitations only). One code locks to exactly one template; an RM10 code can lock to any template (`planFits` in `lib/server.js` / `editor.js`). "We make it for you" and "Full custom" are switched off (`custom: null` hides that section). The order form requires an order code, which goes on the second line of the customer's WhatsApp message. Older notes below mention RM29 for invitations.


- Templates: `wedding` (wedding invitation with countdown, add-to-calendar via Google link and `.ics`, Google Maps / Waze, programme, dress code, photos, RSVP form), `engagement` ("We're engaged!" announcement with the proposal story; switch on a party for details + RSVP), `party` (birthday party invitation for kids or adults: cover art, age sticker, dress-up theme, "good to know" notes, RSVP), `reveal` (gender reveal: guests guess, then pop a balloon / scratch a card / open a box; shows how everyone voted), `baby` (baby announcement with a birth card). Shop category chips: Invitations, Wedding, Baby (the invitation plan cards jump to Invitations).
- **`shared/invite.js`** holds what every invitation shares: `JTS.invite.when / calendar / maps / countdown / schedule / rsvp / photos / reveal`. Load it after `runtime.js`; each template only styles the classes it produces (`.rsvpForm`, `.pick`, `.stepper`, `.send`, `.thanks`, `.count`, `.btn`). `schema.rsvp` can also be a function of the fields (engagement only offers RSVP when a party is switched on).
- **Price groups.** `tier: 'link'` (love pages, RM10, `PRICE`) and `tier: 'invite'` (RM29, `PRICE_INVITE`; with RSVP list RM49, `PRICE_RSVP`). The prices live in `lib/server.js` (`PLANS`) with those optional Cloudflare variables as overrides, and in `shop/config.js` for display, so keep both in step. Order codes carry their plan, so an RM10 code can't lock to an invitation template (`INVITE_TPLS` in `lib/server.js` lists the invitation templates; add new ones there and in `jts_admin`). The plan is part of the payment signature, so it can't be changed after paying.
- **RSVP.** Hosted pages bought with the `rsvp` plan accept replies at `viewer/functions/api/rsvp.js` (one KV key per reply, `rsvp:<slug>:<id>`, data in the key's metadata, at most 800 per page; a guest who changes their mind overwrites their own reply). The host sees them in the editor through `functions/api/guests.js` and can download a CSV. Without the RSVP plan (or in an exported file / manually hosted page) the form opens WhatsApp to the number the couple entered. `publish.js` stores `plan` and `tpl` in the page's KV metadata so the viewer knows what to allow.
- **Votes.** `viewer/functions/api/vote.js` keeps one counter per hosted `reveal` page (`tally:<slug>`). Votes that arrive at the same instant can occasionally be lost; it's for fun, not an election. Each browser counts once.
- **Manual orders.** `jts_admin` can make RM29 and RM49 (with RSVP list) codes too, so the WhatsApp order form offers all three.
- **Free-tier KV limits** apply to RSVPs and votes too (1,000 writes and 1,000 lists a day): roughly a few hundred guests' RSVPs or votes per day across all customers. If invitations take off, move to Cloudflare's $5/month Workers plan.
- `./publish.sh takedown <slug>` also deletes that page's RSVPs and votes.

## Group card (RM10; with signing link RM19)

`groupcard` is the big office card: a cover for the occasion (birthday, farewell, thanks, congrats, get well) that opens onto everyone's messages in different handwriting and pen colours. With an RM10 code the organiser types everyone's messages in the editor. The **`group` plan (RM19, `PRICE_GROUP`)** adds a signing link.

- `schema.group = true` marks the template; the editor then shows a second pay button (RM19) the same way `rsvp` does for invitations. `GROUP_TPLS` in `lib/server.js` (and `GROUP` in `admin.html`) lists the templates the RM19 plan can lock to.
- On first publish `publish.js` gives the order a signing key (`o.gk`) and stores it in the page's KV metadata. `orderInfo` returns the signing link `VIEW_URL/<slug>?sign=<key>`; the editor shows it with Copy and WhatsApp buttons. The person getting the card gets the plain link, without the key.
- Friends who open the signing link see a form (name, message up to 300 characters, pen colour, optional photo shrunk to a 480px JPEG). `viewer/functions/api/sign.js` checks the key and stores one key per signature (`sig:<slug>:<id>`, at most 150 per card). Opening the signing link doesn't count as "they opened it", skips the "Opens at" lock and hides the reply button.
- The card loads signatures with `GET /api/sign?slug=` and shows them after the organiser's own. The organiser sees them in the editor (`functions/api/signs.js`) and can remove any.
- `./publish.sh takedown <slug>` deletes the signatures too.

## Notes

- **Copyright**: every template is drawn and written from scratch (SVG/CSS/canvas), with no third-party characters or images. Songs customers upload are their responsibility; the "music box" is synthesized live by the page and has no copyright issues.
- **Template versions**: when you change a template's fields, bump `version` in `schema.js`. Old drafts will then reset to the new defaults, keeping only the names.
- **Fonts** come from Google Fonts and need internet. Without it, system fonts take over and the page still works.
- **File size**: each photo is compressed to roughly 200–400 KB. The editor warns when an export goes over 15 MB.
- **What the recipient sees**: after answering in the confession, proposal, apology and letter templates, the date is remembered in that browser. Opening the page again goes straight to the ending, with a "watch again" button.
