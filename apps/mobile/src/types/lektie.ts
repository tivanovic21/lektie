// 1. Content: how questions are stored and edited (Studio, Web API). Has the answers, never sent to the app.
// 2. Mobile API: what the app sends and receives. Paths are in src/api/http.ts.
// Every response is wrapped: { message, data }. Until the API exists, src/mocks/ answers instead.

export type Id = string;

// ── 1. Content ─────────────────────────────────────────────────────────
// Every answer explains itself (rule 1): if the student picks B and B is wrong, B's explanation says why.
// Item ids are random and unique inside their question: the app sees them, so they must not hint at the answer.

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
  | { type: 'who_said'; quote: string; options: Option[] } // exactly one correct
  | { type: 'true_false'; statements: (Item & { isTrue: boolean })[] }
  | { type: 'order'; events: Item[] } // stored in the correct order
  | { type: 'match_pairs'; pairs: { id: string; left: string; rightId: string; right: string; explanation: string }[] }
  | { type: 'fill_blank'; text: string; blanks: { id: string; options: Option[] }[] }; // text: "... {{b1}} ..."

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
  explanation: string; // shown after the task
  refs: QuestionRef[];
};

// ── 2. Mobile API ──────────────────────────────────────────────────────
// The app only draws what the API says: it never grades, unlocks, schedules or counts limits.

export type Role = 'STUDENT' | 'PARENT' | 'TEACHER' | 'EDITOR' | 'ADMIN';

export interface User {
  id: Id;
  role: Role;
  username: string;
  displayName: string;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface Session {
  token: string; // sent back as "Authorization: Bearer ..."
  user: User;
}

export interface Book {
  id: Id;
  slug: string;
  title: string;
  author: string;
}

export interface Chapter {
  id: Id;
  number: number;
  title: string;
  readingMinutes: number | null;
  plannedFor: string; // YYYY-MM-DD, from the exam date
  // Chapters are marked as read in order: otherwise one tap would remove the AI's spoiler wall (rule 3).
  // locked -> current (can be marked as read) -> read (quiz is open) -> mastered (quiz passed)
  status: 'locked' | 'current' | 'read' | 'mastered';
}

/** The one thing to do now. */
export type NextStep =
  | { kind: 'read'; chapterId: Id }
  | { kind: 'chapter_quiz'; chapterId: Id }
  | { kind: 'review' }
  | { kind: 'final_quiz' }
  | { kind: 'done' };

/** Why the chat is closed, or what it knows ("zna do 1. poglavlja"). */
export type ChatStatus =
  | { open: true; contextChapter: number; remainingToday: number }
  | { open: false; reason: 'AI_DISABLED' | 'NOTHING_READ' | 'DAILY_LIMIT' };

export interface Enrollment {
  id: Id;
  book: Book;
  examDate: string; // YYYY-MM-DD
  chapters: Chapter[];
  nextStep: NextStep;
  reviewDue: number; // missed questions waiting for review today
  finalQuizOpen: boolean; // all chapters read
  chat: ChatStatus;
}

export interface NewEnrollment {
  bookId: Id;
  examDate: string;
}

// Quiz: start an attempt -> answer each question once -> finish.

export type NewAttempt = { kind: 'chapter'; chapterId: Id } | { kind: 'review' } | { kind: 'final' };

/** Something to show and pick. */
export interface Choice {
  id: string;
  text: string;
}

/** A question without its answers. The API shuffles every list (except statements and blanks). */
export type QuizQuestionBody =
  | { type: 'choice'; multiple: boolean; options: Choice[] }
  | { type: 'who_said'; quote: string; options: Choice[] }
  | { type: 'true_false'; statements: Choice[] }
  | { type: 'order'; events: Choice[] }
  | { type: 'match_pairs'; left: Choice[]; right: Choice[] }
  | { type: 'fill_blank'; text: string; blanks: { id: string; options: Choice[] }[] };

export type QuizQuestion = QuizQuestionBody & {
  id: Id;
  prompt: string;
};

export interface Attempt {
  id: Id;
  kind: NewAttempt['kind'];
  questions: QuizQuestion[];
}

/** attempt_answers.answer */
export type Answer =
  | { selected: string[] } // choice, who_said: option ids
  | { values: Record<string, boolean> } // true_false: statement id -> answer
  | { order: string[] } // order: event ids
  | { pairs: Record<string, string> } // match_pairs: left id -> right id
  | { blanks: Record<string, string> }; // fill_blank: blank id -> option id

export interface NewAnswer {
  questionId: Id;
  answer: Answer;
}

/** Feedback for one option, statement, event or left side of a pair. */
export interface ItemResult {
  id: string;
  // right = the student got it, wrong = the student got it wrong,
  // missed = should have been picked, neutral = rightly not picked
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

// Chat

export interface ChatMessage {
  id: Id;
  role: 'student' | 'assistant';
  content: string;
  contextChapter: number;
  createdAt: string;
}

export interface ChatReply {
  messages: ChatMessage[]; // the saved student message and the answer (a refusal is also just an answer)
  chat: ChatStatus;
}
