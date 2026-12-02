---
name: 行程管家 Schedule Butler
description: Say one sentence and the AI arranges the schedule. A warm consumer surface shared by the app, the landing pages and the admin dashboard.
colors:
  persimmon: "#D4401A"
  persimmon-hover: "#BC3714"
  persimmon-tint: "#FBE6DD"
  on-persimmon: "#FFFFFF"
  ground: "#FBF3E9"
  sand: "#F3E6D6"
  sand-deep: "#EADAC5"
  card: "#FFFFFF"
  line: "#E9DCCB"
  ink: "#2B241F"
  soft: "#6F625A"
  muted: "#8C7F76"
  tag-time: "#A8401C"
  tag-place: "#24704F"
  tag-who: "#7D5208"
  status-pending-bg: "#FBEFD3"
  status-pending: "#7A4F08"
  status-active-bg: "#DDEFF3"
  status-active: "#0F5E7A"
  status-attend-bg: "#DDF0E4"
  status-attend: "#22693F"
  status-notgoing-bg: "#F8E1DC"
  status-notgoing: "#A13A26"
  status-soon-bg: "#ECE3F5"
  status-soon: "#5D3E8A"
  series-users: "#13789E"
  series-schedules: "#8A5A0B"
  dark-ground: "#1C1714"
  dark-sand: "#2A221D"
  dark-sand-deep: "#352B24"
  dark-card: "#26201C"
  dark-line: "#3D322A"
  dark-ink: "#F5EDE4"
  dark-soft: "#BFB1A5"
  dark-persimmon: "#FF6A45"
  dark-persimmon-hover: "#FF8566"
  dark-on-persimmon: "#1C1714"
  dark-tag-time: "#FF9C80"
  dark-tag-place: "#7FD1AA"
  dark-tag-who: "#F0C46A"
typography:
  display:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "clamp(40px, 5.6vw, 80px)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "clamp(34px, 3.6vw, 48px)"
    fontWeight: 900
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "22px"
    fontWeight: 900
    lineHeight: 1.3
  numeral:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.3
    fontFeature: "\"tnum\""
  body:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.8
    fontFeature: "\"tnum\""
  body-ui:
    fontFamily: "Nunito, Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\""
  label:
    fontFamily: "Nunito, PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.4
rounded:
  tag: "8px"
  tile: "12px"
  ctl: "14px"
  inner: "16px"
  button-lg: "20px"
  card: "24px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "24px"
  lg: "40px"
  section: "96px"
  gutter: "clamp(16px, 5.5vw, 80px)"
components:
  button-primary:
    backgroundColor: "{colors.persimmon}"
    textColor: "{colors.on-persimmon}"
    typography: "{typography.label}"
    rounded: "{rounded.ctl}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.persimmon-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.sand-deep}"
    textColor: "{colors.muted}"
  button-primary-lg:
    backgroundColor: "{colors.persimmon}"
    textColor: "{colors.on-persimmon}"
    rounded: "{rounded.button-lg}"
    padding: "20px 30px"
  button-quiet:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ctl}"
    padding: "10px 16px"
  button-quiet-hover:
    backgroundColor: "{colors.sand-deep}"
  field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body-ui}"
    rounded: "{rounded.ctl}"
    padding: "10px 14px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "22px 26px"
  pill:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.soft}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  candidate-row:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.inner}"
    padding: "12px 16px"
  candidate-row-selected:
    backgroundColor: "{colors.card}"
  nav-item:
    textColor: "{colors.soft}"
    rounded: "{rounded.ctl}"
    padding: "12px 16px"
  nav-item-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
  tag-time:
    textColor: "{colors.tag-time}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
  tag-place:
    textColor: "{colors.tag-place}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
  tag-who:
    textColor: "{colors.tag-who}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
---

# Design System: 行程管家 Schedule Butler

## Overview

**Creative North Star: "The Warm Kitchen Table"**

The plans for the day are laid out on a warm, lit table: a peach-paper ground, white soft-cornered cards, sand panels for everything secondary, and warm brown-black ink in place of grey-on-white. It is a consumer surface, friendly and roomy, with heavy rounded type that talks the way a person does. One saturated colour, persimmon, sits on the table and it always means the same thing: you can press this.

Density follows the surface. The landing pages are generous: big black-weight headlines, a 17px body at 1.8 leading for Chinese, and a single hour rail that narrates one day. The admin dashboard is tighter, with a 14px UI body, but it uses the same ground, cards, radii, ink and persimmon, so the operator sees the same product the consumer sees. Time, place and people are the three facts of every plan, and each has its own quiet tinted tag colour.

The confirmed anti-references are the old navy-on-grey corporate admin look (the incumbent Flutter theme in `mobile/lib/theme/app_theme.dart`, which this system replaces) and the generic white-card calendar clone.

**Key Characteristics:**
- Warm tinted ground (never pure white or cool grey) with white cards lifted by a soft warm shadow.
- One action colour, persimmon, reserved for pressable things.
- Heavy rounded type (Nunito 800–900 for Latin and figures, system CJK Hei for Chinese), tabular figures everywhere.
- Soft tinted status pills, never loud fills.
- Light and warm dark schemes defined as one token set.

**Platform coverage.** The landing pages ship both schemes. The dashboard is light only. The Flutter app has not been built in this world yet (its Dart sources were missing from the checkout); its theme is pending and must adopt these tokens, light and warm dark, replacing the navy theme.

## Colors

A warm peach-and-sand palette with brown-black ink, one persimmon action colour, and a small set of soft semantic tints.

### Primary
- **Persimmon** (`persimmon`; dark `dark-persimmon`): the only saturated colour. Primary buttons, links on hover, the active nav icon, the brand mark tile, the filled length of the hour rail and its lit dots, focus outlines, field focus borders, caret and native control accent. Hover deepens to `persimmon-hover` in light and brightens to `dark-persimmon-hover` in dark. Text on it is white in light and `dark-on-persimmon` (dark ground) in dark, because the dark-scheme persimmon is too bright for white text.
- **Persimmon Tint** (`persimmon-tint`): text-selection background only.

### Secondary
- **Time, Place, Who tags** (`tag-time`, `tag-place`, `tag-who` and their dark counterparts): the three facts of a plan, set as text on a 10–12% tint of the same hue. Time is a deep brick, place a forest green, who an ochre. Place green also marks location and route: the chosen-candidate check, the map destination pin and route, and the "attending" pill.

### Tertiary
- **Schedule status tones** (`status-*` and `status-*-bg` pairs): pending ochre, active teal, attend green, not-going brick, coming-soon violet. Not-attended uses sand with `soft` text; cancelled uses sand with `muted` text and a strikethrough. `status-notgoing` doubles as the error-message colour.
- **Chart series** (`series-users` teal, `series-schedules` brown): the only two data colours, validated for colour-vision deficiency and for contrast on white. Bars without a series identity are ink at 80%.

### Neutral
- **Peach Paper** (`ground`): the page background on every surface.
- **Sand** (`sand`): secondary fills: quiet buttons, the dashboard sidebar, candidate rows, icon tiles, closing panels, pill default.
- **Deep Sand** (`sand-deep`): hover for sand fills and the disabled primary button.
- **Card White** (`card`): cards, panels, fields, the active nav item and the selected candidate.
- **Warm Rule** (`line`): borders, table rules, FAQ dividers, the unfilled rail and unlit dots.
- **Brown-Black Ink** (`ink`): primary text, selection rings, chart tooltip ground.
- **Warm Grey** (`soft`): secondary text, labels, captions, inactive nav.
- **Muted** (`muted`): placeholders, field icons and the select chevron. At about 3.7:1 on ground it is not for text that must be read.

### Named Rules
**The Press-Me Rule.** Persimmon appears only on things you can press or on the live state of the day (the rail fill and lit dots). Never on headings, decoration, status, or a selected state. A disabled action loses it entirely.

**The Ink Selects Rule.** A chosen option is marked by an ink ring on a white card, not by persimmon. Place-related confirmation (the check beside a chosen branch) uses place green.

**The Soft Status Rule.** Status is a tinted pill with dark same-hue text. Never a saturated fill.

## Typography

**Display Font:** Nunito (embedded on the landing; first in the dashboard stack), 800–900 for headings and figures
**Body Font:** Nunito for Latin and figures, with PingFang TC / Noto Sans TC / Microsoft JhengHei for Chinese
**Label/Mono Font:** none; labels use the same stack at 800

**Character:** Rounded humanist Latin at heavy weights sits beside system CJK Hei so Chinese stays native and crisp while numbers and English feel friendly. Weight, not size jumps or colour, carries hierarchy.

### Hierarchy
- **Display** (`display`): the landing hero headline only. English drops to `clamp(38px, 4.4vw, 64px)`. Chinese headings use `word-break: keep-all`, `halt` and balanced wrapping.
- **Headline** (`headline`): section headlines; the closing panel scales to `clamp(36px, 4.6vw, 64px)`. Dashboard page titles are 28px at 900.
- **Title** (`title`): a plan's name on a card; dashboard panel titles are 18px at 900.
- **Numeral** (`numeral`): hour labels on the rail and big figures (dashboard stat figures 40px at 900). Always tabular.
- **Body** (`body`): landing prose at 17px (16px under 720px), 1.8 leading for Chinese and 1.65 for English. Lead paragraphs 19–21px. Measure 26–30em.
- **Body UI** (`body-ui`): dashboard tables, fields and buttons at 14px.
- **Label** (`label`): pills, candidate metadata, chosen markers at 13px / 800. Sentence case, no tracking, no uppercase.

### Named Rules
**The Tabular Rule.** `font-feature-settings: "tnum"` is set on the body of every surface. Times and counts must align.

**The Weight Carries It Rule.** Hierarchy steps from 400 body to 700 to 800 labels to 900 headings. Secondary text drops to `soft`, never to a lighter weight.

## Layout

Landing: a centred 1280px wrap with a fluid side gutter (`gutter`). The hero is a split of a big headline at the left and a 400px side column at the right, collapsing to a single column at 1080px. The day section is the hour rail: a 168px time column, a 2px vertical rule, and a 580px card column with an explanatory note beside it, which drops below the card at 1080px. Under 720px the rail moves to a 34px left inset and the hour label sits inline above its card. Sections breathe at 96px; cards stack with 36px between moments.

Dashboard: a 240px sand sidebar beside the content on desktop, becoming a compact top bar below 768px. Content stacks in 24px rhythm. Stat figures sit in a single card divided by 1px `line` gaps (2 columns, 4 from 1280px). Tables live inside a panel with 24px cell padding and a `line` header rule.

Spacing steps observed: 8, 14, 24, 40 and 96px.

## Elevation & Depth

A soft, warm, two-layer lift: a tight 1–2px contact shadow plus a long, negatively spread ambient shadow tinted brown (rgba 80,50,20), so cards float above the peach ground without grey haze. Secondary surfaces are flat sand, relying on tone rather than shadow. In dark, the same structure uses black at higher opacity.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 2px rgba(80,50,20,.05), 0 12px 32px -16px rgba(80,50,20,.18)`): dashboard panels, the active nav item, chart tooltip.
- **Lift Large** (`box-shadow: 0 1px 2px rgba(80,50,20,.05), 0 16px 40px -20px rgba(80,50,20,.22)`): landing cards. Dark: `0 1px 2px rgba(0,0,0,.3), 0 20px 44px -22px rgba(0,0,0,.6)`.

### Named Rules
**The White-Lifts, Sand-Sits Rule.** White cards carry the lift; sand surfaces never take a shadow.

## Shapes

Soft and generous. Cards and panels at `card` radius; buttons, fields, nav items and the brand tile at `ctl`; the large landing button at `button-lg`; candidate rows and the map well at `inner`; icon tiles at `tile`; inline fact tags at `tag`; pills fully round. The landing's closing sand panel opens up to 40px. Borders are rare: 1px `line` for rules and fields, 2px for the candidate ring. Icons are 1.75–2.5 stroke line icons, inline SVG on the landing and lucide in the dashboard.

## Components

### Buttons
Tactile and confident; one bright button per context.
- **Shape:** `ctl` radius in UI; `button-lg` for the landing's main call to action.
- **Primary:** persimmon with white text at 700–800 weight, an optional trailing arrow icon. Landing 18px with 20×30px padding; small 15px with 12×18px.
- **Hover / Focus:** hover to `persimmon-hover`; press scales to .97–.98 with a soft spring (`cubic-bezier(.2,.9,.3,1.4)`, .2s); focus is a persimmon outline 2–3px, offset 2–3px.
- **Disabled:** `sand-deep` with `muted` text, no scale.
- **Quiet:** sand fill, ink text at 600, hover `sand-deep`; used for pagination and secondary actions.
- **Text link:** ink at 800 with no underline, turning persimmon on hover.

### Chips (pills and tags)
- **Pill:** fully round, 13px/800 (12px/700 in the dashboard), 4×12px, sand by default. Status and RSVP pills take a `status-*` or tag pair. A leading 14px icon is allowed.
- **Fact tag:** inline highlight inside a sentence: tag-hue text on its tint, `tag` radius, 1×6px, cloned across line breaks.

### Cards / Containers
- **Corner Style:** `card` radius.
- **Background:** `card`.
- **Shadow Strategy:** Lift (dashboard) or Lift Large (landing).
- **Border:** none.
- **Internal Padding:** 22×26px (18px under 720px); dashboard panels 20px, stat cells 24×28px.

### Inputs / Fields
- **Style:** white field, 1px `line` border, `ctl` radius, 10×14px, 14px text, `muted` placeholder. Selects carry a muted chevron; search fields a leading muted icon and a clear button.
- **Focus:** border to persimmon plus a 4px persimmon ring at 15%.
- **Labels:** 12px/700 `soft` above the field.

### Navigation
- **Dashboard sidebar:** sand rail, 15px/700 items with a 19px icon, `soft` text; hover `sand-deep` and ink; active is a white card with Lift and a persimmon icon. Below 768px it becomes a horizontal bar.
- **Landing nav:** sticky, 80px (68px mobile), ground at 90% with a blur; links 16px/700 `soft` to ink on hover; a small primary button at the right. Links hide under 720px.

### Candidate Row
The place-confirm pattern: a stack of sand rows (`inner` radius, 12×16px) each with a bold branch name, a 13px address and a distance. The chosen row turns white with a 2px ink ring and a place-green check with a "chosen" label.

### Hour Rail (signature)
A vertical 2px `line` rule with an hour label (`numeral`, `soft`) and an 18px ring dot per moment. As the day advances the rule fills persimmon down to the moment in view (`.6s cubic-bezier(.16,1,.3,1)`), passed dots fill persimmon, passed labels turn ink, and the current label scales to 1.12. Moments below the fold rise 18px into place with an exponential ease-out; nothing is ever hidden. Under Reduce Motion nothing moves.

## Do's and Don'ts

### Do:
- **Do** set every surface on `ground` with white `card` containers; use `sand` for anything secondary.
- **Do** keep persimmon to pressable elements and the rail's live state (The Press-Me Rule).
- **Do** mark selection with an ink ring and location confirmation with place green.
- **Do** show schedule status as a soft tinted pill from the `status-*` pairs; keep the seven statuses mapped exactly.
- **Do** use `"tnum"` and Nunito figures for every time and count.
- **Do** define both light and warm dark values when adding a token; in dark, text on persimmon is `dark-on-persimmon`.
- **Do** port these tokens, light and dark, into the Flutter theme when the app is built.

### Don't:
- **Don't** use the navy-on-grey palette of the old Flutter theme, or a cool grey or pure white page ground.
- **Don't** put persimmon on headings, status, decoration or a selected state, and don't leave it on a disabled button.
- **Don't** use saturated fills for status.
- **Don't** use `muted` for text that must be read.
- **Don't** add data colours beyond the two validated series without re-validating for colour-vision deficiency.
- **Don't** shadow sand surfaces.
