# Mobile app progress

Read this first in a new chat. Update it with every commit that changes what is done or next. Keep it short: details are in the code and `git log`.

Branch `feature/mobile-app`, [PR #3](https://github.com/tivanovic21/lektie/pull/3).

## Done

- Login (session in secure storage), start screen (book + exam date), map home, all six question types, chapter/review/final quiz, AI chat, profile, floating tab bar, dark mode.
- Parents have the "Djeca" tab plus all normal tabs for their own reading.
- Cartoon countryside map: solid road behind the reader, stepping stones ahead.
- Four looks on the "Izgled" screen (`src/app/look.tsx`): Bajka, Pustolovina (default), Izlet, Suton (made for teens and adults, map in `src/ui/SunsetMap.tsx`). Colors in `src/theme.ts`; the choice is saved on the phone only, not on the server.
- Dress the AI companion on "Uredi suputnika" (`src/app/outfit.tsx`, drawing in `src/ui/Companion.tsx`): boy or girl ("Suputnik" / "Suputnica", words from `useCompanionName`), 6 hats, plain shirt or apron, backpack or bundle on a stick, 6 colors each for shirt and bag, all free. The default is a traveler with a backpack; apron and bundle are only options, so he isn't taken for Hlapić. Saved on the phone only, like the look (`src/stored.ts`).
- Voice in chat (`src/voice/`): tap the microphone, talk for up to 30 s, the text lands in the message box to check and send. Whisper runs on the phone; the sound stays in memory. The speech model (190 MB) is downloaded once, on first use.
- Parents change their own reading goal date under "Djeca".
- Parents: connect a child with a one-time code (the child types it and confirms the name), stats, AI switch, exam date, remove the connection. Optional PIN view on the child's phone.
- Every API call is in `src/api.ts` with the real line commented out. `src/sampleApi.ts` stands in for the server; state resets when the app reloads.

## Decisions

- Not only for children: parents use the app on their own phone, manage their children and read books themselves.
- The PIN view on the child's phone stays as an extra.
- The companion ("Suputnik") is the AI who walks through the book with the reader. He is not Hlapić; never call him that.
- iPhone only for now. Flow first, strict design after.
- Looks are picked by the reader, never set by age. Maybe later: unlock the companion's hats by finishing chapters.

## Next

1. Try voice on a real iPhone: speed, children's voices, the microphone permission. Installing with a free Apple account was refused by the phone (0xe8008018), so this needs another Apple account. Expo Go works for everything else.
2. Connect the real Mobile API when it is ready.

## Good to know

- Voice needs our own build: `npx expo run:ios` (simulator) or `npx expo run:ios --device` (iPhone on a cable). Everything else still runs in Expo Go, where the microphone button is hidden.
- `patches/expo-modules-jsi@…` makes Expo SDK 58 build with Xcode 26.2 (Expo officially wants 26.4+, and the Mac stays on its macOS version). Remove it once Xcode is newer. `pnpm install` applies it by itself.
- Our own build looks for the dev server on port 8081; for another port: `xcrun simctl spawn booted defaults write hr.lektie.app RCT_jsLocation "localhost:8082"`.
- Voice was tested in the simulator with recorded sentences (about 9 s per sentence there, without the graphics chip), not yet with a real microphone.
- Apple's speech recognition does Croatian only on Apple's servers, so it breaks the child-safety rule. Whisper "base" (57 MB) made too many mistakes; Parakeet sometimes answered in Russian.
- `/` is the map for students and the children for parents (`src/app/(tabs)/index.tsx`); a parent's own map is `/reading`. Expo Router always opens the default tab after login and drops redirects at that moment, so don't redirect there.

## Backend still needs

- Everything listed in `src/api.ts`; shapes are in `src/types/lektie.ts`.
- Login must return a bearer `token`.
- `PUT /enrollments/{id}/exam-date`: only for a parent's own enrollment.
- Parents can have enrollments too; `ai_enabled` is true for their own account.
- New storage: parent's PIN (hash), one-time link codes.
- Limits on the server: wrong PINs, wrong link codes, chat messages per day.

## Try it

`npx expo start --port 8082` in `apps/mobile`. Demo accounts: `student`/`student` (Ana), `novi`/`novi` (Luka: no book, no parent), `parent`/`parent` (Mama, connected to Ana).
