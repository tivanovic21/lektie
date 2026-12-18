// Stand-in for the Mobile API (mark chapters read, quiz grading, AI chat), used only while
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

let enrolled = false; // Luka picked a book

// What the parent's stats are made of. Ana missed the two chapter 1 questions, then passed the quiz.
let missed: string[] = ['q-1', 'q-2'];
let activeDays = [-3, -2, -1].map((n) => isoDay(inDays(n)));
let quizzes: ChildStats['quizzes'] = [{ chapterId: 'ch-1', score: 2, maxScore: 2 }];

const activeToday = () => {
  activeDays = [...new Set([...activeDays, isoDay(inDays(0))])];
};

export function currentEnrollment(token: string | null): Enrollment | null {
  return token?.endsWith(sample.newStudent.id) && !enrolled ? null : { ...sample.enrollment };
}

/** Spread chapters over the first 80% of the days; the rest is for review and the final quiz. */
function plan(chapters: Chapter[], examDate: string): Chapter[] {
  const days = Math.ceil(daysUntil(examDate) * 0.8);
  return chapters.map((c, i) => ({
    ...c,
    plannedFor: isoDay(inDays(Math.floor((i * days) / chapters.length))),
  }));
}

// ponytail: one sample enrollment, so a new one replaces Ana's until the app reloads
export function enroll({ examDate }: NewEnrollment): Enrollment {
  enrolled = true;
  sample.chat.length = 0;
  missed = [];
  activeDays = [];
  quizzes = [];
  Object.assign(sample.enrollment, {
    examDate,
    startedAt: new Date().toISOString(),
    chapters: plan(sample.chapters, examDate),
    readChapters: [],
    masteredChapters: [],
    reviewDue: 0,
    streak: 0,
    chat: { open: false, reason: sample.newStudent.aiEnabled ? 'NOTHING_READ' : 'AI_DISABLED' },
  } satisfies Partial<Enrollment>);
  return { ...sample.enrollment };
}

export function markRead(chapterId: string): Enrollment {
  const e = sample.enrollment;
  const n = sample.chapters.find((c) => c.id === chapterId)!.number;
  e.readChapters = [...e.readChapters, n];
  activeToday();
  // The AI now knows the book up to this chapter (rule 3).
  if (e.chat.open) e.chat = { ...e.chat, contextChapter: n };
  else if (e.chat.reason === 'NOTHING_READ') e.chat = { open: true, contextChapter: n, remainingToday: 20 };
  return { ...e };
}

const attempts = new Map<
  string,
  { kind: NewAttempt; questions: Question[]; answers: Map<string, boolean> }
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

export function start(kind: NewAttempt): Attempt {
  const all = sample.questions;
  // Sample content only covers chapters 1-2, so other chapters get every sample question.
  const forChapter = kind.kind === 'chapter' ? all.filter((q) => q.chapterId === kind.chapterId) : [];
  const questions =
    kind.kind === 'review' ? all.filter((q) => missed.includes(q.id)) : forChapter.length ? forChapter : all;
  const id = `attempt-${Date.now()}`;
  attempts.set(id, { kind, questions, answers: new Map() });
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
  const { kind, questions, answers } = attempts.get(attemptId)!;
  const right = questions.filter((q) => answers.get(q.id)).map((q) => q.id);
  const correct = right.length;
  const e = sample.enrollment;
  const maxScore = questions.length;
  const passed = correct >= Math.ceil(maxScore * 0.7);
  if (kind.kind === 'chapter' && passed) {
    const n = sample.chapters.find((c) => c.id === kind.chapterId)!.number;
    if (!e.masteredChapters.includes(n)) e.masteredChapters = [...e.masteredChapters, n];
  }
  if (kind.kind !== 'review') {
    const chapterId = kind.kind === 'chapter' ? kind.chapterId : null;
    const best = quizzes.find((q) => q.chapterId === chapterId);
    if (!best || correct > best.score)
      quizzes = [...quizzes.filter((q) => q !== best), { chapterId, score: correct, maxScore }];
  }
  // Missed questions come back until they are answered right.
  const wrong = questions.map((q) => q.id).filter((id) => !right.includes(id));
  missed = [...new Set([...missed, ...wrong])].filter((id) => !right.includes(id));
  e.reviewDue = missed.length;
  activeToday();
  return { score: correct, maxScore, passed, enrollment: { ...e } };
}

// Chat: the real API asks Claude with the book up to chapter N; these replies only show the shape.

const REPLIES = [
  'Dobro pitanje! Što ti misliš, zašto se to dogodilo?',
  'Zanimljivo! Koji te dio poglavlja na to podsjetio?',
  'Sjeti se kako se Hlapić tada osjećao. Kako bi ti postupio/la na njegovom mjestu?',
];

export function chatHistory(): ChatMessage[] {
  return [...sample.chat];
}

export function sendChat(content: string): ChatReply {
  const e = sample.enrollment;
  if (!e.chat.open) return { messages: [], chat: e.chat };
  const n = e.chat.contextChapter;
  const now = new Date().toISOString();
  // Rule 4: the AI guides with questions and never writes homework.
  const homework = /dnevnik|zadać|zadac|napiši|napisi|sastav/i.test(content);
  const answer = homework
    ? 'To ćeš napisati sam/a, a ja ti mogu pomoći da se prisjetiš. Što ti se u knjizi najviše svidjelo?'
    : REPLIES[sample.chat.length % REPLIES.length];
  const messages: ChatMessage[] = [
    { id: `m-${Date.now()}`, role: 'student', content, contextChapter: n, createdAt: now },
    { id: `m-${Date.now()}-a`, role: 'assistant', content: answer, contextChapter: n, createdAt: now },
  ];
  sample.chat.push(...messages);
  const remainingToday = e.chat.remainingToday - 1;
  e.chat = remainingToday > 0 ? { ...e.chat, remainingToday } : { open: false, reason: 'DAILY_LIMIT' };
  return { messages, chat: e.chat };
}

// Login and the parent's view.

export function login(username: string, password: string): Session {
  const user = [sample.student, sample.newStudent, sample.parent].find(
    (u) => u.username === username.trim().toLowerCase() && password === u.username,
  );
  if (!user) throw new Error('Krivo korisničko ime ili lozinka.');
  return { token: `sample-token-${user.id}`, user: { ...user } };
}

export function children(): ChildProgress[] {
  const stats: ChildStats = {
    activeDays,
    quizzes,
    toReview: sample.questions
      .filter((q) => missed.includes(q.id))
      .map((q) => ({ questionId: q.id, explanation: q.explanation, chapterNumber: q.refs[0].chapterNumber })),
  };
  const all: ChildProgress[] = [
    { student: { ...sample.student }, enrollment: { ...sample.enrollment }, stats },
    {
      student: { ...sample.newStudent },
      enrollment: enrolled ? { ...sample.enrollment } : null,
      stats: enrolled ? stats : { activeDays: [], quizzes: [], toReview: [] },
    },
  ];
  return all.filter((c) => linked.has(c.student.id));
}

export function setExamDate(examDate: string): Enrollment {
  const e = sample.enrollment;
  const unread = plan(e.chapters.filter((c) => !e.readChapters.includes(c.number)), examDate);
  e.examDate = examDate;
  e.chapters = e.chapters.map((c) => unread.find((u) => u.id === c.id) ?? c);
  return { ...e };
}

// Connecting a child with the parent's one-time code.

const linked = new Set<Id>([sample.student.id]); // children connected to Mama
let linkCode: LinkCode | null = null;

const studentOf = (token: string | null) =>
  token?.endsWith(sample.newStudent.id) ? sample.newStudent : sample.student;

export function createLinkCode(): LinkCode {
  linkCode = {
    code: String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0'),
    expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
  };
  return linkCode;
}

export function parents(token: string | null): LinkedParent[] {
  return linked.has(studentOf(token).id)
    ? [{ id: sample.parent.id, displayName: sample.parent.displayName }]
    : [];
}

export function checkLinkCode(code: string): LinkedParent {
  if (code !== linkCode?.code || Date.parse(linkCode.expiresAt) < Date.now())
    throw new Error('Ovaj kod ne vrijedi. Provjeri brojke ili zamoli roditelja za novi.');
  return { id: sample.parent.id, displayName: sample.parent.displayName };
}

export function linkParent(code: string, token: string | null): LinkedParent[] {
  checkLinkCode(code);
  linkCode = null; // works only once
  linked.add(studentOf(token).id);
  return parents(token);
}

export function removeChild(studentId: Id) {
  setAiEnabled(studentId, false);
  linked.delete(studentId);
}

export function setAiEnabled(studentId: Id, enabled: boolean): User {
  const student = studentId === sample.student.id ? sample.student : sample.newStudent;
  student.aiEnabled = enabled;
  if (student === sample.newStudent && !enrolled) return { ...student };
  const e = sample.enrollment;
  const n = Math.max(0, ...e.readChapters);
  e.chat = !enabled
    ? { open: false, reason: 'AI_DISABLED' }
    : n === 0
      ? { open: false, reason: 'NOTHING_READ' }
      : { open: true, contextChapter: n, remainingToday: 20 };
  return { ...student };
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
