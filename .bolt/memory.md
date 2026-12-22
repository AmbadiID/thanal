# Project memory

## Product intent & audience

- "Thanal" (renamed from "Jodi") — a mobile-first dating PWA for Malayalis (Kerala audience).
- Tagline: "Where hearts find shade" — nature-inspired brand line shown on login and page title.
- Core flows: email auth → profile creation → Discover swipe feed → mutual likes (Matches) → real-time chat between matched users.
- Profile fields: name, age, gender, Kerala district (all 14), bio, up to 6 interests (Kerala-flavored options, e.g. Mollywood, sadhyam, houseboats), profile photo upload.

## Brand personality & voice

- Warm, playful, culturally local; now with a nature/shade motif in the identity.
- Celebratory on match ("It's a match!" popup); friendly Malayali-inflected copy touches.

## Visual design & UX direction

- Warm rose/sunset color theme on welcome and throughout.
- App icon/logo: minimalist leaf with a small heart at its base (heart-leaf mark).
- Login screen: app name + tagline with the leaf-heart logo.
- Mobile-first, card-stack swipe feed with animated Like/Pass buttons.
- Tab-based app shell: Discover, Matches, Profile; bottom nav suits phone use.
- Real-time chat screen shows instant messages without refresh (Supabase Realtime channel).
- PWA-installable; manifest name/icon updated to Thanal branding.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react icons; `@/` alias to `src/` (per `.bolt/prompt`).
- Supabase for database, email/password auth, photo storage bucket, and real-time chat channels.
- Renamed app everywhere: header, login screen, page title, PWA manifest — keep future branding consistent as "Thanal".
- Schema built via two migrations: tables + security (RLS policies). Profiles are publicly browsable in the feed; each user can read/update only their own row. Storage bucket for profile photos.
- No extra UI/theme/icon packages installed beyond the defaults.

## Open questions & assumptions

- Real-time chat not yet tested across two live devices; verify Supabase Realtime if messages lag.
- No matching algorithm sophistication — simple feed ordering; matching is strictly mutual like.
- No account recovery flow, moderation, or unmatch/block features yet.