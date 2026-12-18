# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

One custom, branded look shared by iOS and Android. Only native touches differ (safe areas, back gesture, haptics, status bar).

## Users

- **Students, ages ~8-10** (grades 3-4, Croatian primary school) reading their lektira, *Čudnovate zgode šegrta Hlapića*, before a test or oral exam. They use the app in short sessions after reading a chapter on paper or as an e-book.
- **Parents** use the app on their own phone with their own account. They can also read books themselves with everything students have (their own chat needs no permission). They connect a child with a one-time code that the child types in and confirms, and can remove the connection at any time. They see the child's progress, change the exam date and turn the AI chat on. Families that share one phone can open the same view on the child's phone with a 4-digit PIN.
- Teachers and editors use the web app (Lektie Studio), not this one.

The app is not only for children: older students and adults use it too. The reader picks one of four looks: Bajka (young children), Pustolovina (older children, default), Izlet (anyone who likes the mountains) or Suton (high school students and adults).

## Product Purpose

Make sure the student reads and remembers the book. Flow: pick book + exam date -> the app plans the chapters -> the student reads -> short chapter quiz (6-10 items, 2-4 min) -> AI chat about the book -> final quiz. Missed questions come back in review. Success: the student reads every chapter, understands it, and is ready for the exam.

The reader walks through the book with an AI companion ("Suputnik") whom they can dress up and talk to, a boy or a girl. The companion is not Hlapić or any other character from a book.

## Positioning

Duolingo's method (short sessions, instant feedback, streaks, spaced review) applied to one specific school book. Every answer explains itself and points back to the chapter. The AI only knows the book up to the student's current chapter, so it cannot spoil or do homework.

## Operating Context

The student reads the book away from the app, then opens the app to mark the chapter as read and play its quiz. Sessions are short, often at home in the afternoon or evening. Parents check in occasionally.

## Capabilities and Constraints

- The app is dumb: the Mobile API grades, shuffles, unlocks chapters, plans and counts limits. Questions arrive without answers; explanations arrive after the student answers.
- Chapters are marked as read in order. The AI chat is closed until chapter 1 is read and until a parent turns it on.
- Question types: choice (single/multiple), who said it, true/false, order events, match pairs, fill the blank. Tap only, no free-text answers in quizzes.
- Voice in chat is transcribed on the phone; audio is never stored.
- Language: Croatian only.
- Scope: one book, one school, one teacher. Final demo: a student solves a quiz or two and chats with the AI.
- Backend API shapes are not final; the app must stay easy to change.

## Brand Commitments

- Name: Lektie. Tagline: "Pročitaj. Zapamti. Položi."
- Personality: friendly, playful, encouraging, never punishing. Duolingo-like and very simple to use (the earlier prototype set this bar).

## Evidence on Hand

- Book content and questions for Hlapić come from the backend (seeded by the team). No real student data, testimonials or metrics yet: do not invent them.

## Product Principles

1. Reading first, quiz second. Never give a shortcut that skips the book.
2. Every answer teaches: say why it is right or wrong and which chapter to reread.
3. No spoilers: nothing after the student's current chapter.
4. Forgiving: no penalties that block reading. Mistakes come back as review, not punishment.
5. One obvious next step on every screen.

## Accessibility & Inclusion

Young readers: large type, big tap targets (min 48pt), short sentences, icons with labels, no reliance on color alone for right/wrong. Respect system dark mode and reduced motion. Child safety: no ads, no external links, no social features; name, age and school are never sent to the AI.
