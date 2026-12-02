---
version: 1
slug: "mobile-lib-screens-home-screen-dart"
primary_target: "mobile/lib/screens/home_screen.dart"
related_targets: ["mobile/lib","web/landing.html","dashboard/src"]
---

# 行程管家 app shell and screens

Scope: the Flutter app (all screens), the visual world shared with web/landing*.html and dashboard/. Visitor mode: Operate (the landing pages get their own Persuade brief when built).

Audience and job: B2C consumers in Taiwan arranging plans with friends, family and clients by saying or typing one sentence; invitees answer RSVPs. Constraints: every feature, route and API call survives; zh-TW first, en complete; no `autofocus: true` in dialogs (IME); system back and edge-swipe stay intact; schedule status set PD/AT/AD/NG/NA/CL/CS and attend set P/AT/NG unchanged.

Unresolved: whether navigation moves from the drawer to a bottom bar depends on reading `mobile/lib/screens/main_shell.dart`, which was missing from this checkout because the `lib/` gitignore rule also matched `mobile/lib/`. The rule was fixed on 2026-12-02 and the file is to be pushed from the user's Mac. Flutter SDK is not installed on this Windows machine; app verification happens on the user's machine.

## Direction contract

THESIS: A friendly consumer app that answers "what's on, when, and where" in one glance, and whose single bright colour always means "you can press this". It refuses both the old navy-on-grey corporate admin look and the generic white-card calendar clone.

OWN-WORLD: Warm tinted ground (#FBF3E9 range) with white soft-cornered cards (radius 20–24), a pale sand surface for secondary fills, warm brown-black ink (#2B241F) and warm grey secondary text (#6F625A). One saturated persimmon action colour (around #D4401A, tuned to keep white text ≥4.5:1) used only on actionable elements; disabled actions lose it entirely. Status colours are soft tinted pills, never loud fills. The warm dark scheme uses ground #1C1714, card #26201C and action #FF6A45. Type: system UI faces (PingFang TC / Noto Sans TC) with rounded humanist Latin on the web; plain-language labels written as a person would say them.

STORY: The user opens the app, reads one sentence about their day, sees the next plan with time, place and who is coming, and presses one bright button to say the next plan. Everything else (calendar, contacts, invitations, settings) is a thumb's reach away.

FIRST VIEWPORT: Home. A date line, then a plain-sentence summary heading ("今天有 2 個約，晚上 7 點出門"). Below it a large persimmon "說一句話，排好行程" pill (mic + text, opens AI chat). Then today's plans as single-column white cards: time first, title, place, people and RSVP pill. Tomorrow and later sit under quiet section labels. Past and cancelled plans are muted. A persistent bottom bar, if the shell allows, holds 今天 / 日曆 / 朋友 / 我的, with the active tab in the action colour.

FORM: Warm Consumer Surface (catalog challenger digital-design-canon-warm-consumer-app-surface), chosen by the user from the bolder re-roll hand; seed:c13575d34be38b1e. Signature move: the day narrated as one sentence, mirroring the one-sentence input, plus the docked say-it pill as the only saturated element on each screen. Motion: a soft spring scale on press, no bounce on entry, crossfade under Reduce Motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
