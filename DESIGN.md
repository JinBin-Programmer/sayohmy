---
name: Say Oh My!
description: Friendly gift-shop design system for the Say Oh My! shop page (sayohmy.com). White ground, full-width colour fields per section, berry action colour, rounded display type, Mochi the mascot.
colors:
  berry: "#cc2f68"
  berry-dark: "#a82356"
  berry-soft: "#ffe9f0"
  butter: "#ffe27a"
  butter-soft: "#fff3c2"
  lilac-soft: "#f0eaff"
  mint-soft: "#e3f7ee"
  sky-soft: "#e4f0ff"
  plum: "#3a2342"
  whatsapp-green: "#1a7f45"
  ink: "#24172b"
  ink-2: "#4a3d52"
  ink-3: "#625569"
  tone: "#f6f1f7"
  line: "#ebe4ee"
  ground: "#ffffff"
typography:
  display:
    fontFamily: "Fredoka, ui-rounded, system-ui, sans-serif"
    fontSize: "clamp(42px, 6vw, 80px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Fredoka, ui-rounded, system-ui, sans-serif"
    fontSize: "clamp(34px, 4.4vw, 54px)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Fredoka, ui-rounded, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "ui-rounded, SF Pro Rounded, system-ui, -apple-system, Segoe UI, Roboto, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "ui-rounded, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
rounded:
  pill: "999px"
  media: "24px"
  box: "28px"
  plan: "32px"
  panel: "40px"
spacing:
  section: "104px"
  section-phone: "72px"
  gutter: "28px"
  gutter-phone: "20px"
  container: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.berry}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "13px 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.berry-dark}"
  button-ghost:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "13px 26px"
    height: "52px"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp-green}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
  chip:
    backgroundColor: "{colors.tone}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "9px 17px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "16px"
    padding: "12px 14px"
---

# Design System: Say Oh My!

## Overview

**North star: "The Friendly Gift Counter."** The shop page is the category-standard layout (headline and actions left, a live template playing on the right, clear sections below) executed with the polish of Duolingo, Canva, Paperless Post and Headspace. It is cheerful and confident, never cheesy: big rounded type, whole sections painted in soft friendly colours, one berry colour for every action, and Mochi the mascot as the recurring character. The product itself (real templates playing in phones) is always the hero picture.

Anti-references: the half-finished version of this layout (soft grey text, outlined cards, glows, small labels above headings, emoji used as icons).

## Colors

### Primary
- **Berry** (#cc2f68): every primary action (Start for free, Use this, Continue), the coloured half of the hero headline, prices, step numbers, the closing band. White text on it is 5:1.
- **Berry Dark** (#a82356): hover state of berry buttons.

### Secondary
- **Butter** (#ffe27a): the hero panel behind the live demo, the play button, the "Video" tag, the fast-pay card. Never used for text.
- **Section fields**: Butter Soft #fff3c2 (pricing), Lilac Soft #f0eaff (order-code strip, videos, full custom), Mint Soft #e3f7ee (customise), Sky Soft #e4f0ff (devices), Berry Soft #ffe9f0 (icon tiles, selected chips).
- **WhatsApp Green** (#1a7f45): WhatsApp buttons only (5:1 with white).
- **Plum** (#3a2342): the dark "full custom" plan card.

### Neutral
- **Ink** (#24172b): headings and main text.
- **Ink 2** (#4a3d52): running text, lead sentences, labels (9–10:1).
- **Ink 3** (#625569): secondary notes only (6–7:1).
- **Tone** (#f6f1f7): chips, ghost buttons inside cards, order boxes, FAQ rows.
- **Line** (#ebe4ee): input and ghost-button borders only.
- **Ground** (#ffffff).

### Named Rules
- **One action colour.** Berry means "do this". Nothing decorative is berry except the headline accent and prices.
- **Colour owns whole sections.** Sections alternate white and one soft field; colour is never a scattered accent or a gradient.
- **Running text is never light grey.** Body copy is Ink 2 or darker.

## Typography

- **Display** (Fredoka 700, clamp(42px, 6vw, 80px), 1.02): the hero headline only, two lines in every language.
- **Headline** (Fredoka 700, clamp(34px, 4.4vw, 54px), 1.06): one per section.
- **Title** (Fredoka 600, 21–26px): template names, feature names, steps, plan names, box titles.
- **Body** (system rounded stack, 17px desktop / 16px phone, 1.55): running text, capped near 64ch.
- **Label** (system rounded, 14–16px, 700): chips, tags, form labels. Sentence case, never uppercase tracked.

Simplified Chinese headings use **ZCOOL KuaiLe** (weight 400) through `:root:lang(zh-CN)`; Traditional Chinese, Japanese and Korean use Fredoka with the system's CJK fallback at a smaller display size. Prices use Fredoka 700 (64px plan price, 36px order total).

## Layout

- Container 1200px, side gutter 28px (20px on phones); sections 104px apart (72px on phones).
- Section heads are two columns on desktop (headline left, one sentence right, bottom-aligned), centred only for the devices and pricing sections; one column below 980px.
- Templates: auto-fill grid, min 255px, 40px row gap; phones show 6 then "See all".
- Breakpoints: 980px (single column hero, nav links hidden), 640px (phone: full-width buttons, fixed Try free / WhatsApp dock).

## Elevation & Depth

Flat. Surfaces separate by tone steps and colour fields, not shadows or outlines. Two exceptions, both floating objects: the template card's hover lift shadow and Mochi's speech bubble.

## Shapes

Pill buttons and chips (999px); media and template thumbnails 24px; boxes 28px; plan cards 32px; the hero panel 40px. No 1px outline cards.

## Components

- **Buttons**: berry primary, white ghost with a 2px line border (berry on hover), WhatsApp green. Min height 52px (58px in the hero). Press scales to 0.97.
- **Chips** (occasions, demo switcher, customise tabs): tone fill, ink when selected, berry border on hover.
- **Template card**: no container; 4:3 rounded thumbnail with category / Watch / Video tags, Fredoka title, berry "From RM10", three-line description, tone "Demo" and berry "Use this" buttons.
- **Feature item**: 60px rounded icon tile (berry, butter or mint soft) with a 2px-stroke drawn icon, title, one sentence.
- **Steps**: real ordered list, berry number circles on a butter connecting line.
- **Plan card**: white, 3px berry border when popular, heart bullets (drawn SVG).
- **FAQ**: tone rows that turn butter-soft when open, a round "+" that rotates to "×".
- **Closing band**: full-width berry field with Mochi, the slogan and a white button.

## Do's and Don'ts

- Do show a real template playing wherever a picture is needed.
- Do keep every headline at two lines or fewer in all 11 languages; shorten the translation before shrinking the type.
- Do draw icons as 2px rounded-stroke SVG.
- Don't put small uppercase labels above headings.
- Don't use gradients, glows or outlined cards.
- Don't use emoji as interface icons (emoji inside customer content and Mochi's speech are fine).
- Don't invent reviews, customer counts or press.
