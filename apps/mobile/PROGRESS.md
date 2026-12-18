# Mobile app progress

Read this first in a new chat. Update it with every commit that changes what is done or next. Keep it short: details are in the code and `git log`.

Branch `feature/mobile-app`, local only (not pushed, no PR yet).

## Done

- Login (session in secure storage), start screen (book + exam date), map home, all six question types, chapter/review/final quiz, AI chat, profile, floating tab bar, dark mode.
- Parents: connect a child with a one-time code (the child types it and confirms the name), stats, AI switch, exam date, remove the connection. Optional PIN view on the child's phone.
- Every API call is in `src/api.ts` with the real line commented out. `src/sampleApi.ts` stands in for the server; state resets when the app reloads.

## Decisions

- Not only for children: parents use the app on their own phone, manage their children and read books themselves.
- The PIN view on the child's phone stays as an extra.
- iPhone only for now. Flow first, strict design after.
- Later: themes (young children / older children / teens and adults), customizable Hlapić.

## In progress

1. Parents get all normal tabs plus "Djeca".
2. Calmer map: the user finds the current one too childlike and "on the nose".

## Backend still needs

- Everything listed in `src/api.ts`; shapes are in `src/types/lektie.ts`.
- Login must return a bearer `token`.
- New storage: parent's PIN (hash), one-time link codes.
- Limits on the server: wrong PINs, wrong link codes, chat messages per day.

## Try it

`npx expo start --port 8082` in `apps/mobile`. Demo accounts: `student`/`student` (Ana), `novi`/`novi` (Luka: no book, no parent), `parent`/`parent` (Mama, connected to Ana).
