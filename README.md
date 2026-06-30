# Fretwork — personal guitar practice app

A clean web app to learn guitar, with light & dark mode. Built with Next.js (App Router), TypeScript, bun, Tailwind CSS v4, shadcn/ui, and Firebase (Auth + Firestore). Tabs live in a collapsible sidebar (drawer on mobile).

## Tabs

- **Chords** — your chord library with visual fretboard diagrams, including **barre chords** (add a bar across strings at a fret). Add your own or quick-add common chords. **Challenge mode** is a read-only drill that flashes chords one at a time at a speed you control (1–10s), with random order and a sound cue, so you can practice switching fast.
- **Ear Training** — append-only log. For each song, save the key, chord progression, and any notes you worked out by ear.
- **Routine** — build timed practice routines made of sections (e.g. "2m Wonderwall strum", "5m G–Em–C–D"). Play one with a circular countdown, audio cue at each section change, pause / resume / reset / skip / jump-to-section, and overall progress.
- **Rhythm** — a **metronome** (BPM slider, tap tempo, 2/3/4/6 beats with accent and visual beats) and a **strumming trainer** (editable down/up/rest grid over a bar, play-along highlighting, presets, and save your own patterns).

All data is private to your account and stored per user in Firestore.

## 1. Set up Firebase (free)

1. Go to <https://console.firebase.google.com> and create a project.
2. In the project, open **Build → Authentication → Get started**, then enable **Email/Password** under the *Sign-in method* tab.
3. Open **Build → Firestore Database → Create database**. Start in **production mode**, pick a region.
4. Replace the rules with the contents of [`firestore.rules`](./firestore.rules) (Firestore → Rules → paste → Publish). This locks each user to their own data.
5. Add a **Web app**: Project settings (gear icon) → *Your apps* → Web (`</>`). Copy the config values.

## 2. Configure environment

Copy `.env.example` to `.env.local` and fill in the values from the Firebase web-app config:

```
cp .env.example .env.local
```

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

> These keys are safe to expose in the browser — that's how Firebase web apps work. Your data is protected by the Firestore security rules and Auth, not by hiding these keys.

## 3. Run locally

```
bun install
bun dev
```

Open <http://localhost:3000>. Create an account (your email + a strong password) and sign in.

## 4. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, **New Project → import the repo**.
3. Add the same six `NEXT_PUBLIC_FIREBASE_*` variables under **Settings → Environment Variables**.
4. Deploy. (Optional) In Firebase → Authentication → Settings → Authorized domains, add your `*.vercel.app` domain.

### Lock it down to just you

Email/Password sign-up is open by default. Since this is your personal app:

- Create your account once, then in **Firebase → Authentication → Settings → User actions**, turn **off** "Enable create (sign-up)" to stop anyone else from registering.

## Tech notes

- Auth and routing guard live in `src/lib/auth.tsx`; protected pages are under `src/app/(app)/`.
- Firestore data access is in `src/lib/db.ts` (`users/{uid}/{chords|ears|routines}`).
- Fretboard diagrams render as SVG in `src/components/Fretboard.tsx` (no image assets).
- Audio cues use the Web Audio API (`src/lib/sound.ts`), no sound files needed.
