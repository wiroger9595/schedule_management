---
version: 1
slug: "web-landing-html"
primary_target: "web/landing.html"
related_targets: ["web/landing-en.html"]
---

# 行程管家 landing pages (web/landing.html, web/landing-en.html)

Scope: the marketing pages, zh-TW and en mirrors. Visitor mode: Persuade. World: Warm Consumer Surface (see the app brief); this surface owns composition only.

Audience and action: Taiwanese consumers deciding whether the app is worth trying. The product is in early access, so the action is 申請早期體驗 (mailto to the team). There are no store links, prices, user counts or testimonials, and none may be invented. Constraints: single-file HTML with no external dependencies (fonts embedded, CJK on system faces); zh/en pages link to each other; every factual claim comes from PRODUCT.md (6 model fallbacks, 3 location layers, 3 attendance states, PostgreSQL self-hosted, Flutter iOS/Android/macOS, offline not supported).

## Direction contract

THESIS: The page is one ordinary Wednesday. You say one sentence in the morning and arrive at dinner on time in the evening, with every product mechanism shown at the moment it happens. It refuses the feature-grid landing page and the split hero with a phone mockup.

OWN-WORLD: Warm ground with white soft cards (radius 24), sand panels, warm brown-black ink, and persimmon used only for the action button, the live hour dot and links. Nunito (embedded) for Latin and figures, with system CJK Hei for Chinese. Big plain-language headlines in black weight; time numerals in tabular Nunito.

STORY: The visitor understands that one sentence becomes a correct schedule, believes it because each step (parse, ask, confirm a real branch, invite, RSVP, remind, navigate) is shown happening, and applies for early access.

FIRST VIEWPORT: Nav (logo, 怎麼運作, 背後的技術, 常見問題, EN, small CTA). An 88px two-line headline 說一句話，今天就排好了。 at the left. At the right, a short paragraph and the persimmon 申請早期體驗 button. Directly below, the hour rail starts: 08:00 with the sentence card (time, place and person tagged) and 08:01 with the follow-up card listing three real branch candidates, both visible above the fold at 1440×900.

FORM: Dealt surface structure "One day, narrated" (position 3 on my list), chosen by the user; seed:4742216ed76aa2bb. Signature interaction: the day advances as you scroll. The rail line fills persimmon down to the moment in view, passed hours light up, and the current hour label scales up. Motion grammar: moments below the fold rise 18px into place as they enter (transform only, never hidden), with exponential ease-out. Under Reduce Motion the rail still fills but nothing moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
