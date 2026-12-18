# Mobile app progress

Read this first in a new chat. Update it with every commit that changes what is done or next. Keep it short: details are in the code and `git log`.

Branch `feature/mobile-app`, local only (not pushed, no PR yet).

## Done

- Login (session in secure storage), start screen (book + exam date), map home, all six question types, chapter/review/final quiz, AI chat, profile, floating tab bar, dark mode.
- Parents have the "Djeca" tab plus all normal tabs for their own reading.
- Cartoon countryside map: solid road behind the reader, stepping stones ahead.
- Three looks on the "Izgled" screen (`src/app/look.tsx`): Bajka, Pustolovina (default), Izlet. Colors in `src/theme.ts`; the choice is saved on the phone only, not on the server.
- Dress the AI companion on "Uredi suputnika" (`src/app/outfit.tsx`, drawing in `src/ui/Companion.tsx`): 6 hats, 6 shirt and 6 bundle colors, all free. Saved on the phone only, like the look (`src/stored.ts`).
- Parents: connect a child with a one-time code (the child types it and confirms the name), stats, AI switch, exam date, remove the connection. Optional PIN view on the child's phone.
- Every API call is in `src/api.ts` with the real line commented out. `src/sampleApi.ts` stands in for the server; state resets when the app reloads.

## Decisions

- Not only for children: parents use the app on their own phone, manage their children and read books themselves.
- The PIN view on the child's phone stays as an extra.
- The companion ("Suputnik") is the AI who walks through the book with the reader. He is not Hlapić; never call him that.
- iPhone only for now. Flow first, strict design after.
- Looks are picked by the reader, never set by age. Maybe later: unlock the companion's hats by finishing chapters.

## Next

1. Small gap: a parent can't change their own reading goal date yet.

## Good to know

- `/` is the map for students and the children for parents (`src/app/(tabs)/index.tsx`); a parent's own map is `/reading`. Expo Router always opens the default tab after login and drops redirects at that moment, so don't redirect there.

## Backend still needs

- Everything listed in `src/api.ts`; shapes are in `src/types/lektie.ts`.
- Login must return a bearer `token`.
- Parents can have enrollments too; `ai_enabled` is true for their own account.
- New storage: parent's PIN (hash), one-time link codes.
- Limits on the server: wrong PINs, wrong link codes, chat messages per day.

## Try it

`npx expo start --port 8082` in `apps/mobile`. Demo accounts: `student`/`student` (Ana), `novi`/`novi` (Luka: no book, no parent), `parent`/`parent` (Mama, connected to Ana).
