// Stand-in for the Mobile API (reading, quiz grading, AI chat, parents), used only while
// src/api.ts returns sample data. Delete each part once its endpoint exists.
import { daysUntil, inDays, isoDay } from './dates';
import * as sample from './sample';
import type {
  Answer,
  AnswerResult,
  Attempt,
  AttemptResult,
  Chapter,
  ChatMessage,
  ChatReply,
  ChatStatus,
  ChildProgress,
  ChildStats,
  Enrollment,
  Id,
  ItemResult,
  LinkCode,
  LinkedParent,
  NewAttempt,
  NewEnrollment,
  ParentLock,
  Question,
  QuizQuestion,
  Session,
  User,
} from './types/lektie';

/** What the server would store for one person who reads: a student, or a parent reading for themselves. */
interface Reader {
  user: User;
  enrollment: Enrollment | null;
  chat: ChatMessage[];
  chatLeft: number; // messages left today
  missed: Id[]; // questions waiting for review
  activeDays: string[];
  quizzes: ChildStats['quizzes'];
}

const newReader = (user: User): Reader => ({
  user,
  enrollment: null,
  chat: [],
  chatLeft: 20,
  missed: [],
  activeDays: [],
  quizzes: [],
});

const ana: Reader = {
  ...newReader(sample.student),
  enrollment: sample.enrollment,
  chat: sample.chat,
  missed: ['q-1', 'q-2'], // missed at first, then the chapter 1 quiz was passed
  activeDays: [-3, -2, -1].map((n) => isoDay(inDays(n))),
  quizzes: [{ chapterId: 'ch-1', score: 2, maxScore: 2 }],
};
const readers = [ana, newReader(sample.newStudent), newReader(sample.parent)];

const byToken = (token: string | null) => readers.find((r) => token?.endsWith(r.user.id)) ?? ana;
const byUser = (id: Id) => readers.find((r) => r.user.id === id)!;
const byEnrollment = (id: Id) =>
  readers.find((r) => r.enrollment?.id === id) as Reader & { enrollment: Enrollment };

function chatStatus({ user, enrollment, chatLeft }: Reader): ChatStatus {
  const n = Math.max(0, ...(enrollment?.readChapters ?? [])); // the spoiler wall (rule 3)
  if (!user.aiEnabled) return { open: false, reason: 'AI_DISABLED' };
  if (n === 0) return { open: false, reason: 'NOTHING_READ' };
  if (chatLeft <= 0) return { open: false, reason: 'DAILY_LIMIT' };
  return { open: true, contextChapter: n, remainingToday: chatLeft };
}

const current = (r: Reader): Enrollment | null =>
  r.enrollment && { ...r.enrollment, chat: chatStatus(r) };

function activeToday(r: Reader) {
  const today = isoDay(inDays(0));
  if (r.activeDays.includes(today)) return;
  r.activeDays.push(today);
  r.enrollment!.streak++;
}

// Reading

export function currentEnrollment(token: string | null): Enrollment | null {
  return current(byToken(token));
}

/** Spread chapters over the first 80% of the days; the rest is for review and the final quiz. */
function plan(chapters: Chapter[], examDate: string): Chapter[] {
  const days = Math.ceil(daysUntil(examDate) * 0.8);
  return chapters.map((c, i) => ({
    ...c,
    plannedFor: isoDay(inDays(Math.floor((i * days) / chapters.length))),
  }));
}

export function enroll(token: string | null, { examDate }: NewEnrollment): Enrollment {
  const r = byToken(token);
  r.enrollment = {
    id: `enr-${r.user.id}`,
    book: sample.book,
    examDate,
    startedAt: new Date().toISOString(),
    chapters: plan(sample.chapters, examDate),
    readChapters: [],
    masteredChapters: [],
    reviewDue: 0,
    streak: 0,
    chat: chatStatus(r),
  };
  return current(r)!;
}

export function markRead(enrollmentId: Id, chapterId: Id): Enrollment {
  const r = byEnrollment(enrollmentId);
  const n = r.enrollment.chapters.find((c) => c.id === chapterId)!.number;
  r.enrollment.readChapters = [...r.enrollment.readChapters, n];
  activeToday(r);
  return current(r)!;
}

// Quiz

const attempts = new Map<
  string,
  { reader: Reader; kind: NewAttempt; questions: Question[]; answers: Map<string, boolean> }
>();

const shuffle = <T>(list: T[]) =>
  list
    .map((x) => [Math.random(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x);

/** What the API would send: the question without answers or explanations. */
function hide(q: Question): QuizQuestion {
  const base = { id: q.id, prompt: q.prompt };
  const strip = <T extends { id: string; text: string }>(list: T[]) =>
    list.map(({ id, text }) => ({ id, text }));
  switch (q.type) {
    case 'choice':
      return { ...base, type: q.type, multiple: q.multiple, options: strip(q.options) };
    case 'who_said':
      return { ...base, type: q.type, quote: q.quote, options: strip(q.options) };
    case 'true_false':
      return { ...base, type: q.type, statements: strip(q.statements) };
    case 'order':
      return { ...base, type: q.type, events: shuffle(strip(q.events)) };
    case 'match_pairs':
      return {
        ...base,
        type: q.type,
        left: q.pairs.map((p) => ({ id: p.id, text: p.left })),
        right: shuffle(q.pairs.map((p) => ({ id: p.id, text: p.right }))),
      };
    case 'fill_blank':
      return {
        ...base,
        type: q.type,
        text: q.text,
        blanks: q.blanks.map((b) => ({ id: b.id, options: strip(b.options) })),
      };
  }
}

function grade(q: Question, a: Answer): Omit<AnswerResult, 'explanation' | 'refs'> {
  let items: ItemResult[];
  let solution: Answer;
  switch (q.type) {
    case 'choice':
    case 'who_said': {
      const picked = 'selected' in a ? a.selected : [];
      items = q.options.map((o) => ({
        id: o.id,
        explanation: o.explanation,
        result: picked.includes(o.id)
          ? o.correct
            ? 'right'
            : 'wrong'
          : o.correct
            ? 'missed'
            : 'neutral',
      }));
      solution = { selected: q.options.filter((o) => o.correct).map((o) => o.id) };
      break;
    }
    case 'true_false': {
      const values = 'values' in a ? a.values : {};
      items = q.statements.map((s) => ({
        id: s.id,
        explanation: s.explanation,
        result: values[s.id] === s.isTrue ? 'right' : 'wrong',
      }));
      solution = { values: Object.fromEntries(q.statements.map((s) => [s.id, s.isTrue])) };
      break;
    }
    case 'order': {
      const order = 'order' in a ? a.order : [];
      items = q.events.map((e, i) => ({
        id: e.id,
        explanation: e.explanation,
        result: order[i] === e.id ? 'right' : 'wrong',
      }));
      solution = { order: q.events.map((e) => e.id) };
      break;
    }
    case 'match_pairs': {
      const pairs = 'pairs' in a ? a.pairs : {};
      items = q.pairs.map((p) => ({
        id: p.id,
        explanation: p.explanation,
        result: pairs[p.id] === p.id ? 'right' : 'wrong',
      }));
      solution = { pairs: Object.fromEntries(q.pairs.map((p) => [p.id, p.id])) };
      break;
    }
    case 'fill_blank': {
      const blanks = 'blanks' in a ? a.blanks : {};
      items = q.blanks.map((b) => {
        const picked = b.options.find((o) => o.id === blanks[b.id]);
        const right = b.options.find((o) => o.correct)!;
        return {
          id: b.id,
          explanation: (picked ?? right).explanation,
          result: picked?.correct ? 'right' : 'wrong',
        };
      });
      solution = {
        blanks: Object.fromEntries(q.blanks.map((b) => [b.id, b.options.find((o) => o.correct)!.id])),
      };
      break;
    }
  }
  const correct = items.every((i) => i.result === 'right' || i.result === 'neutral');
  return { correct, items, solution };
}

export function start(enrollmentId: Id, kind: NewAttempt): Attempt {
  const reader = byEnrollment(enrollmentId);
  const all = sample.questions;
  // Sample content only covers chapters 1-2, so other chapters get every sample question.
  const forChapter = kind.kind === 'chapter' ? all.filter((q) => q.chapterId === kind.chapterId) : [];
  const questions =
    kind.kind === 'review'
      ? all.filter((q) => reader.missed.includes(q.id))
      : forChapter.length
        ? forChapter
        : all;
  const id = `attempt-${attempts.size + 1}`;
  attempts.set(id, { reader, kind, questions, answers: new Map() });
  return { id, kind: kind.kind, questions: questions.map(hide) };
}

export function answer(attemptId: string, questionId: string, a: Answer): AnswerResult {
  const attempt = attempts.get(attemptId)!;
  const q = attempt.questions.find((x) => x.id === questionId)!;
  const result = grade(q, a);
  // Like the API: only the first answer to a question counts.
  if (!attempt.answers.has(questionId)) attempt.answers.set(questionId, result.correct);
  return { ...result, explanation: q.explanation, refs: q.refs };
}

export function finish(attemptId: string): AttemptResult {
  const { reader: r, kind, questions, answers } = attempts.get(attemptId)!;
  const e = r.enrollment!;
  const right = questions.filter((q) => answers.get(q.id)).map((q) => q.id);
  const score = right.length;
  const maxScore = questions.length;
  const passed = score >= Math.ceil(maxScore * 0.7);
  if (kind.kind === 'chapter' && passed) {
    const n = e.chapters.find((c) => c.id === kind.chapterId)!.number;
    if (!e.masteredChapters.includes(n)) e.masteredChapters = [...e.masteredChapters, n];
  }
  if (kind.kind !== 'review') {
    const chapterId = kind.kind === 'chapter' ? kind.chapterId : null;
    const best = r.quizzes.find((q) => q.chapterId === chapterId);
    if (!best || score > best.score)
      r.quizzes = [...r.quizzes.filter((q) => q !== best), { chapterId, score, maxScore }];
  }
  // Missed questions come back until they are answered right.
  const wrong = questions.map((q) => q.id).filter((id) => !right.includes(id));
  r.missed = [...new Set([...r.missed, ...wrong])].filter((id) => !right.includes(id));
  e.reviewDue = r.missed.length;
  activeToday(r);
  return { score, maxScore, passed, enrollment: current(r)! };
}

// Chat: the real API asks Claude with the book up to chapter N; these replies only show the shape.

const REPLIES = [
  'Dobro pitanje! Što ti misliš, zašto se to dogodilo?',
  'Zanimljivo! Koji te dio poglavlja na to podsjetio?',
  'Sjeti se kako se Hlapić tada osjećao. Kako bi ti postupio/la na njegovom mjestu?',
];

export function chatHistory(enrollmentId: Id): ChatMessage[] {
  return [...byEnrollment(enrollmentId).chat];
}

export function sendChat(enrollmentId: Id, content: string): ChatReply {
  const r = byEnrollment(enrollmentId);
  const status = chatStatus(r);
  if (!status.open) return { messages: [], chat: status };
  const n = status.contextChapter;
  const now = new Date().toISOString();
  // Rule 4: the AI guides with questions and never writes homework.
  const homework = /dnevnik|zadać|zadac|napiši|napisi|sastav/i.test(content);
  const answer = homework
    ? 'To ćeš napisati sam/a, a ja ti mogu pomoći da se prisjetiš. Što ti se u knjizi najviše svidjelo?'
    : REPLIES[r.chat.length % REPLIES.length];
  const messages: ChatMessage[] = [
    { id: `m-${Date.now()}`, role: 'student', content, contextChapter: n, createdAt: now },
    { id: `m-${Date.now()}-a`, role: 'assistant', content: answer, contextChapter: n, createdAt: now },
  ];
  r.chat.push(...messages);
  r.chatLeft--;
  return { messages, chat: chatStatus(r) };
}

// Login and the parent's view of their children

export function login(username: string, password: string): Session {
  const user = readers
    .map((r) => r.user)
    .find((u) => u.username === username.trim().toLowerCase() && password === u.username);
  if (!user) throw new Error('Krivo korisničko ime ili lozinka.');
  return { token: `sample-token-${user.id}`, user: { ...user } };
}

const linked = new Set<Id>([sample.student.id]); // children connected to Mama

export function children(): ChildProgress[] {
  return readers
    .filter((r) => linked.has(r.user.id))
    .map((r) => ({
      student: { ...r.user },
      enrollment: current(r),
      stats: {
        activeDays: r.activeDays,
        quizzes: r.quizzes,
        toReview: sample.questions
          .filter((q) => r.missed.includes(q.id))
          .map((q) => ({
            questionId: q.id,
            explanation: q.explanation,
            chapterNumber: q.refs[0].chapterNumber,
          })),
      },
    }));
}

export const setExamDate = (studentId: Id, examDate: string) => replan(byUser(studentId), examDate);

export function setGoalDate(enrollmentId: Id, examDate: string): Enrollment {
  const r = byEnrollment(enrollmentId);
  if (r.user.role !== 'PARENT') throw new Error('Only for a parent\'s own reading');
  return replan(r, examDate);
}

function replan(r: Reader, examDate: string): Enrollment {
  const e = r.enrollment!;
  const unread = plan(e.chapters.filter((c) => !e.readChapters.includes(c.number)), examDate);
  e.examDate = examDate;
  e.chapters = e.chapters.map((c) => unread.find((u) => u.id === c.id) ?? c);
  return current(r)!;
}

export function setAiEnabled(studentId: Id, enabled: boolean): User {
  const { user } = byUser(studentId);
  user.aiEnabled = enabled;
  return { ...user };
}

// Connecting a child with the parent's one-time code

let linkCode: LinkCode | null = null;

export function createLinkCode(): LinkCode {
  linkCode = {
    code: String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0'),
    expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
  };
  return linkCode;
}

export function parents(token: string | null): LinkedParent[] {
  const { id, displayName } = sample.parent;
  return linked.has(byToken(token).user.id) ? [{ id, displayName }] : [];
}

export function checkLinkCode(code: string): LinkedParent {
  if (code !== linkCode?.code || Date.parse(linkCode.expiresAt) < Date.now())
    throw new Error('Ovaj kod ne vrijedi. Provjeri brojke ili zamoli roditelja za novi.');
  return { id: sample.parent.id, displayName: sample.parent.displayName };
}

export function linkParent(code: string, token: string | null): LinkedParent[] {
  checkLinkCode(code);
  linkCode = null; // works only once
  linked.add(byToken(token).user.id);
  return parents(token);
}

export function removeChild(studentId: Id) {
  setAiEnabled(studentId, false);
  linked.delete(studentId);
}

// Parent lock: the real API stores a hash and unblocks after a while.

const MAX_TRIES = 5;
let pin: string | null = null;
let wrongPins = 0;

export function parentLock(): ParentLock {
  return { pinSet: pin !== null };
}

export function setParentPin(value: string) {
  pin = value;
  wrongPins = 0;
}

export function unlockParent(value: string): Session {
  if (wrongPins < MAX_TRIES && value === pin) {
    wrongPins = 0;
    return login(sample.parent.username, sample.parent.username);
  }
  wrongPins++;
  const left = MAX_TRIES - wrongPins;
  throw new Error(
    left > 0
      ? `Krivi PIN. Preostalo pokušaja: ${left}.`
      : 'Previše krivih pokušaja. Postavite novi PIN roditeljskom prijavom.',
  );
}
