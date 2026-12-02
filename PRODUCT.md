# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

The primary product is a Flutter app for iOS and Android (macOS also builds). The user chose **one brand look on both iOS and Android**, not a per-OS design language. Only native affordances adapt per platform: back gestures, safe areas, haptics, keyboard and IME behaviour, and permission prompts. Two secondary web surfaces share the same brand: the marketing pages (`web/landing.html`, `web/landing-en.html`) and the internal admin dashboard (`dashboard/`, Vite + React + Tailwind).

## Users

Mainly B2C. Ordinary consumers download the app from the store and use it to arrange their own plans with friends, family and clients: meals, sports, meetings, dates. They are mostly Chinese speakers in Taiwan, and they create plans on their phone by typing or speaking one natural sentence instead of filling in a form. Invited contacts are a second audience. They get push, email or LINE notifications and reply attending or not attending.

The admin dashboard is internal and is used only by the operator, who watches users and schedules.

## Product Purpose

行程管家 (Schedule Butler): say one sentence and the AI arranges the schedule. The AI pulls out the time, place and people, asks only about what is missing, confirms ambiguous places from real map candidates, then saves the schedule and sends reminders and invitations. Success means a plan exists, correctly located, with attendees notified, in one short conversation.

## Positioning

The app parses everyday Chinese (Taiwan) sentences into schedules, and it refuses to guess. If something is missing, it asks. If a place is ambiguous, it shows real candidates. If a location can't be found, it asks for an address. A three-stage location pipeline (HERE → OpenStreetMap → Google Places), with a coordinate/address sanity check, avoids picking the wrong city or a landmark with the same name.

## Operating Context

- Used one-handed on a phone, often in transit, frequently with a Chinese IME or voice input (speech_to_text).
- Main loop: AI chat → location confirm card → schedule created → reminders (FCM push + email; LINE as a sending option) → invitees reply via RSVP.
- Other surfaces: schedule list (home), calendar, map, to-do list, contacts and contact history, invitations inbox, profile, settings, manual add-schedule form, location picker.
- The interface is in Traditional Chinese (zh-TW, primary) and English through easy_localization. Copy must hold up in both.

## Capabilities and Constraints

- Schedule status set (must stay in sync with server): PD pending, AT active, AD attend, NG notGoing, NA notAttended, CL cancel, CS comingSoon. Attendee status is a separate set: P / AT / NG.
- Subscription: free tier with a monthly AI quota, and Pro (RevenueCat `purchases_flutter`). BYOK (bring your own AI key) is supported.
- Sign-in: email/password, Google, Apple.
- Maps: Google Maps widget, geolocation, deep links to navigation.
- Home-screen widget (`home_widget`).
- Dialogs must not use `autofocus: true` because it breaks the Chinese IME. Use a post-frame callback with a FocusNode instead.
- Offline mode is not supported.
- Every existing feature, flow, route and API call must survive a redesign.

## Brand Commitments

- Name: 行程管家 / Schedule Butler. Tagline: 「說一句話，AI 就把行程排好」.
- Voice: plain, honest, practical Traditional Chinese. No hype ("不是花招，是真的扛得住").

## Evidence on Hand

- App screenshots: `screenshots/`, `screenshots1/`. These are outdated against the current theme.
- Real architecture facts that can be used in marketing: 6 AI model fallbacks, 3 location layers, 3 attendance states.
- The product is in early access. There are no real testimonials, user counts, press or pricing yet. Do not fabricate any of them.

## Product Principles

1. One sentence is the primary input. Forms are the fallback.
2. Never guess silently. Ask, show candidates, and confirm.
3. When and where is answered at a glance: time, place and people are the core facts of every plan.
4. Consumer-grade warmth with operational reliability. Reminders and RSVPs must feel trustworthy.
5. Chinese first, and fully bilingual.
