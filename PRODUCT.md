# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Young people in Malaysia (Chinese-, Malay- and English-speaking) who want to surprise someone: a confession, an anniversary, a birthday, an apology, a long-distance message. Most arrive on a phone, from TikTok, Shopee, WhatsApp or a shared link.
- Friends and family making birthday, thank-you, farewell and congratulations pages.
- Hosts sending wedding, engagement and party invitations, gender reveals and baby announcements (with an optional RSVP list).

The job: make something that feels like a real, moving gift, cheaply and quickly, without design skills or an app, and send it as one link or QR code.

## Product Purpose

Say Oh My! turns a message into a small interactive web page that plays when opened (unwrap a gift, light the stars, open an envelope, blow out candles, then the question or the wish). The customer picks one of 25 templates, adds names, words, photos, videos and music in the editor, previews it free, then pays to unlock and puts it online at a private link with a QR card. Success: a visitor understands within seconds that this is a real moving gift, cheap and easy, for any occasion, and starts making one.

## Positioning

Not a card or an e-card: a page that performs a little ritual for one person, made in minutes on a phone for RM10 nett, with "they opened it / said yes" notifications. Malaysia-first (RM, DuitNow/TNG, Malay and Chinese), but works in 11 languages.

## Operating Context

- Shop/promotional page: `index.html` (sayohmy.com). Editor: `editor.html`. Customer pages: for.sayohmy.com/<9 characters>.
- Payment: Stripe online (instant unlock), or DuitNow / Touch 'n Go QR confirmed by hand by the owner (usually within a few hours). Orders also come from Shopee and TikTok Shop; the owner creates order codes in a local admin page.
- One order code = one page, locked to its template; editable any time.

## Capabilities and Constraints

- 25 templates across occasions; customisation (colours, decorations, cake, balloons, stars, fonts, music); photos and videos (≤60s, compressed in the browser); 11 languages (zh, zh-Hant, en, ms, id, ja, ko, es, pt, fr, de), every visible string translated through `tools/i18n/`.
- Prices (shop/config.js and lib/server.js): RM10 per page (love pages and invitations), RM49 invitation with RSVP list, "We make it for you" and full custom by quote. All nett, no hidden fees.
- Static site on Cloudflare Pages + Functions; no build step; plain HTML/CSS/JS.
- Business: JIN TECH SOLUTION, SSM 202403294675 (JM101439-V).

## Brand Commitments

- Name "Say Oh My!" (English only); tagline "Small Price, Big Surprises" / "小小价钱，大大惊喜".
- Mochi, the round mochi mascot with a leaf sprout and pink cheeks, stays (in the shop and the editor).
- Tone: cute and playful, warm, never cheesy or pushy.
- The pink colour is not binding; the palette and type may be redesigned.

## Evidence on Hand

- Live template demos (`templates/*/index.html`, sample mode) and thumbnails (`shop/thumbs/<lang>/`).
- Promo videos `shop/promo-en.mp4`, `shop/promo-zh.mp4` and per-template walkthrough videos.
- No testimonials, reviews, customer counts or press yet. Real customer pages may be shown later only with the customer's permission; none are available now. Never fabricate proof.

## Product Principles

1. Show the gift moving; a demo beats a description.
2. Price and effort are honest and visible: RM10 nett, minutes, on a phone.
3. Every occasion has a home, love pages first.
4. Every language is a first-class citizen; layouts must survive German and Chinese alike.

## Brand Commitments (design direction)

- Standing preference (chosen 2026-11-03): the category-standard layout for the shop page, executed at full craft: headline and actions on the left, a live template demo on the right, clear sections below. Quality bar: Duolingo, Canva, Paperless Post, Headspace (their level of polish, not their look).
