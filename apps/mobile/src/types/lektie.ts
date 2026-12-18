// JSON shapes the Mobile API returns. They mirror db/migrations/V2__schema.sql (snake_case -> camelCase).
// Until the API exists, src/api.ts returns sample data in the same shapes.

export type Id = string;

// Every response is wrapped as { message, data }; src/api.ts unwraps it.

export type Role = 'STUDENT' | 'PARENT' | 'TEACHER' | 'EDITOR' | 'ADMIN'; // hr.lektie.common.user.Role

export interface User {
  id: Id;
  role: Role;
  username: string;
  displayName: string;
  aiEnabled: boolean; // students: off until a parent turns it on (rule 5); a parent's own account: on
}

/** POST /auth/login { login, password } -> the app sends the token as "Authorization: Bearer ...". */
export interface Session {
  token: string;
  user: User;
}

/** What a parent sees for each linked child (GET /parent/children). */
export interface ChildProgress {
  student: User;
  enrollment: Enrollment | null; // null = no book picked yet
  stats: ChildStats;
}

export interface ChildStats {
  activeDays: string[]; // YYYY-MM-DD within the last 7 days with a chapter read or a quiz done
  quizzes: { chapterId: Id | null; score: number; maxScore: number }[]; // best finished attempt; null = final quiz
  // Missed and not yet learned. Questions.explanation, because prompts like "Točno ili netočno?" say nothing alone.
  toReview: { questionId: Id; explanation: string; chapterNumber: number }[];
}

/**
 * Connecting a child to a parent (parent_links): the parent gets a one-time code in their own app and the
 * child types it in theirs.
 * - POST /parent/link-codes (parent): new code, works once and for 10 minutes; replaces the previous one.
 * - POST /parent-links/check { code } (student): whose code it is, so the child can confirm the person.
 * - POST /parent-links { code } (student): connect. The API limits wrong codes per student.
 * - DELETE /parent/children/{id} (parent): disconnect. The last parent leaving also turns the AI off (rule 5).
 */
export interface LinkCode {
  code: string; // 6 digits
  expiresAt: string; // ISO timestamp
}

export interface LinkedParent {
  id: Id;
  displayName: string;
}

/**
 * Optional: the parent area on the child's phone, behind a 4-digit PIN.
 * - GET /parent-lock (student token): has a linked parent set a PIN?
 * - POST /parent-lock/unlock { pin } (student token): Session of that parent with a short-lived token.
 *   The API counts wrong PINs and blocks guessing.
 * - PUT /parent/pin { pin } (parent token): store only a hash.
 */
export interface ParentLock {
  pinSet: boolean;
}

export interface Book {
  id: Id;
  slug: string;
  title: string;
  author: string;
}

export interface Chapter {
  id: Id;
  bookId: Id;
  number: number;
  title: string;
  readingMinutes: number | null;
  plannedFor?: string; // YYYY-MM-DD, the day the reading plan puts this chapter on
}

// ── Questions ──────────────────────────────────────────────────────────
// Every answer explains itself (rule 1): if the student picks B and B is wrong, B's explanation says why.

export interface Item {
  id: string;
  text: string;
  explanation: string;
}

export interface Option extends Item {
  correct: boolean;
}

/** questions.type + questions.body */
export type QuestionBody =
  | { type: 'choice'; multiple: boolean; options: Option[] }
  | { type: 'who_said'; quote: string; options: Option[] }
  | { type: 'true_false'; statements: (Item & { isTrue: boolean })[] }
  | { type: 'order'; events: Item[] } // stored in the correct order; shuffle before showing
  | { type: 'match_pairs'; pairs: { id: string; left: string; right: string; explanation: string }[] }
  | { type: 'fill_blank'; text: string; blanks: { id: string; options: Option[] }[] }; // text: "... {{b1}} ..."

export type QuestionType = QuestionBody['type'];

/** Where the answer is in the book ("Ponovno pročitaj: 2. poglavlje"). */
export interface QuestionRef {
  chapterId: Id;
  chapterNumber: number;
  quote: string | null;
}

export type Question = QuestionBody & {
  id: Id;
  chapterId: Id | null; // null = final quiz only
  prompt: string;
  explanation: string; // shown after the task ("Bravo!" / "Skoro!")
  refs: QuestionRef[];
};

/** attempt_answers.answer */
export type Answer =
  | { selected: string[] } // choice, who_said
  | { values: Record<string, boolean> } // true_false: statementId -> answer
  | { order: string[] } // order: event ids
  | { pairs: Record<string, string> } // match_pairs: id of left side -> id of the pair whose right side was picked
  | { blanks: Record<string, string> }; // fill_blank: blankId -> optionId

// ── Quiz (Mobile API) ─────────────────────────────────────────────────
// Start an attempt -> answer each question once -> finish. The API grades; the app only draws.

export type NewAttempt =
  | { kind: 'chapter'; chapterId: Id }
  | { kind: 'review' }
  | { kind: 'final' };

/** Something to show and pick. */
export interface Choice {
  id: string;
  text: string;
}

/** A question as the app gets it: no answers. The API shuffles options, events and right sides. */
export type QuizQuestion = (
  | { type: 'choice'; multiple: boolean; options: Choice[] }
  | { type: 'who_said'; quote: string; options: Choice[] }
  | { type: 'true_false'; statements: Choice[] }
  | { type: 'order'; events: Choice[] }
  | { type: 'match_pairs'; left: Choice[]; right: Choice[] }
  | { type: 'fill_blank'; text: string; blanks: { id: string; options: Choice[] }[] }
) & { id: Id; prompt: string };

export interface Attempt {
  id: Id;
  kind: NewAttempt['kind'];
  questions: QuizQuestion[];
}

export interface NewAnswer {
  questionId: Id;
  answer: Answer;
}

/** Feedback for one option, statement, event, left side of a pair, or blank. */
export interface ItemResult {
  id: string;
  // right = got it, wrong = got it wrong, missed = should have picked it, neutral = rightly left out
  result: 'right' | 'wrong' | 'missed' | 'neutral';
  explanation: string;
}

export interface AnswerResult {
  correct: boolean; // all or nothing
  explanation: string;
  items: ItemResult[];
  solution: Answer; // same shape as the student's answer
  refs: QuestionRef[];
}

export interface AttemptResult {
  score: number;
  maxScore: number;
  passed: boolean;
  enrollment: Enrollment; // already updated
}

// ── Progress ───────────────────────────────────────────────────────────

export interface Enrollment {
  id: Id;
  book: Book;
  examDate: string; // YYYY-MM-DD
  startedAt: string; // ISO timestamp
  chapters: Chapter[];
  readChapters: number[]; // "Pročitao/la sam"; the highest one is the AI's spoiler wall
  masteredChapters: number[]; // chapter quiz passed
  reviewDue: number; // missed questions waiting for review today
  streak: number; // days in a row with a chapter read or a quiz done
  chat: ChatStatus;
}

/** POST /enrollments: pick a book and exam date. The API plans the chapters (Chapter.plannedFor). */
export interface NewEnrollment {
  bookId: Id;
  examDate: string; // YYYY-MM-DD, after today
}

/** Why the AI chat is closed, or how far into the book it knows (rule 3: never past chapter N). */
export type ChatStatus =
  | { open: true; contextChapter: number; remainingToday: number }
  | { open: false; reason: 'AI_DISABLED' | 'NOTHING_READ' | 'DAILY_LIMIT' };

export interface ReviewItem {
  question: Question;
  box: number;
  dueAt: string;
}

export interface Note {
  id: Id;
  chapterId: Id | null;
  body: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: Id;
  role: 'student' | 'assistant';
  content: string;
  contextChapter: number; // "zna do 1. poglavlja"
  createdAt: string;
}

/** POST /enrollments/{id}/chat answers with both saved messages (a refusal is just a friendly answer). */
export interface ChatReply {
  messages: ChatMessage[];
  chat: ChatStatus;
}
