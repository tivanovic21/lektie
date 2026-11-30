// In-memory Mobile API. Everything resets when the app reloads.
// Simplified on purpose: any login works, and review brings every missed question back right away (no boxes).
import { ApiError, type Api } from '../api/http.ts';
import type { Answer, Chapter, ChatMessage, ChatStatus, Enrollment, Id, NewAttempt, NextStep, Question } from '../types/lektie.ts';
import { grade, toQuizQuestion } from './grading.ts';
import { aiReplies, book, chapters, questions, student } from './hlapic.ts';

const PASS = 0.8;
const DAILY_LIMIT = 10;
const DAY = 24 * 60 * 60 * 1000;

interface MockAttempt {
  start: NewAttempt;
  questions: Question[];
  answers: Map<Id, boolean>;
  finished: boolean;
}

export function createMockApi({ aiEnabled = true, delayMs = 300 } = {}): Api {
  let signedIn = false;
  let exam: { date: string; startedAt: number } | null = null;
  let read = 0; // chapters 1..read are read
  let finalPassed = false;
  let nextId = 1;
  const mastered = new Set<Id>();
  const missed = new Set<Id>();
  const attempts = new Map<Id, MockAttempt>();
  const messages: ChatMessage[] = [];

  /** Every call goes through here: waits a little, and answers with a copy like a real server would. */
  async function respond<T>(handle: () => T, isPublic = false): Promise<T> {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (!isPublic && !signedIn) throw new ApiError(401, 'Prijavi se.');
    return JSON.parse(JSON.stringify(handle()));
  }

  const statusOf = (number: number, id: Id): Chapter['status'] => {
    if (mastered.has(id)) return 'mastered';
    if (number <= read) return 'read';
    return number === read + 1 ? 'current' : 'locked';
  };

  function nextStep(): NextStep {
    const quiz = chapters.find((chapter) => chapter.number <= read && !mastered.has(chapter.id));
    if (quiz) return { kind: 'chapter_quiz', chapterId: quiz.id };
    if (missed.size > 0) return { kind: 'review' };
    const current = chapters.find((chapter) => chapter.number === read + 1);
    if (current) return { kind: 'read', chapterId: current.id };
    return { kind: finalPassed ? 'done' : 'final_quiz' };
  }

  function chatStatus(): ChatStatus {
    if (!aiEnabled) return { open: false, reason: 'AI_DISABLED' };
    if (read === 0) return { open: false, reason: 'NOTHING_READ' };
    const remainingToday = DAILY_LIMIT - messages.filter((message) => message.role === 'student').length;
    if (remainingToday <= 0) return { open: false, reason: 'DAILY_LIMIT' };
    return { open: true, contextChapter: read, remainingToday };
  }

  function enrollment(): Enrollment {
    if (!exam) throw new ApiError(404, 'Prvo odaberi knjigu.');
    const { date, startedAt } = exam;
    const daysLeft = Math.max(0, Math.floor((Date.parse(date) - startedAt) / DAY));
    return {
      id: 'enrollment',
      book,
      examDate: date,
      chapters: chapters.map((chapter, i) => ({
        ...chapter,
        status: statusOf(chapter.number, chapter.id),
        plannedFor: isoDate(startedAt + Math.floor((daysLeft * i) / chapters.length) * DAY),
      })),
      nextStep: nextStep(),
      reviewDue: missed.size,
      finalQuizOpen: read === chapters.length,
      chat: chatStatus(),
    };
  }

  function questionsFor(start: NewAttempt): Question[] {
    if (start.kind === 'review') return questions.filter((question) => missed.has(question.id));
    if (start.kind === 'final') {
      if (read < chapters.length) throw new ApiError(409, 'Prvo pročitaj sva poglavlja.');
      return questions;
    }
    const chapter = chapters.find(({ id }) => id === start.chapterId);
    if (!chapter) throw new ApiError(404, 'Poglavlje ne postoji.');
    if (chapter.number > read) throw new ApiError(409, 'Prvo pročitaj poglavlje.');
    return questions.filter((question) => question.chapterId === start.chapterId);
  }

  function attempt(id: Id): MockAttempt {
    const found = attempts.get(id);
    if (!found) throw new ApiError(404, 'Kviz ne postoji.');
    if (found.finished) throw new ApiError(409, 'Kviz je već završen.');
    return found;
  }

  return {
    setToken(value) {
      signedIn = value !== null;
    },

    login: ({ login, password }) =>
      respond(() => {
        if (!login.trim() || !password) throw new ApiError(401, 'Pogrešno korisničko ime ili lozinka.');
        return { token: 'mock', user: student };
      }, true),
    me: () => respond(() => student),

    books: () => respond(() => [book]),
    enroll: ({ bookId, examDate }) =>
      respond(() => {
        if (bookId !== book.id) throw new ApiError(404, 'Knjiga ne postoji.');
        if (exam) throw new ApiError(409, 'Već čitaš ovu knjigu.');
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(examDate) ||
            Number.isNaN(Date.parse(examDate)) ||
            examDate < isoDate(Date.now())
          ) {
          throw new ApiError(400, 'Datum ispita mora biti u budućnosti.');
        }
        exam = { date: examDate, startedAt: Date.parse(isoDate(Date.now())) };
        return enrollment();
      }),
    currentEnrollment: () => respond(() => (exam ? enrollment() : null)),
    markRead: (_enrollmentId, chapterId) =>
      respond(() => {
        const chapter = enrollment().chapters.find(({ id }) => id === chapterId);
        if (!chapter) throw new ApiError(404, 'Poglavlje ne postoji.');
        if (chapter.status === 'locked') throw new ApiError(409, 'Poglavlja se čitaju redom.');
        read = Math.max(read, chapter.number);
        return enrollment();
      }),

    startAttempt: (_enrollmentId, start) =>
      respond(() => {
        enrollment();
        const picked = questionsFor(start);
        if (picked.length === 0) throw new ApiError(409, 'Nema pitanja.');
        const id = `attempt-${nextId++}`;
        attempts.set(id, { start, questions: picked, answers: new Map(), finished: false });
        return { id, kind: start.kind, questions: picked.map(toQuizQuestion) };
      }),
    answer: (attemptId, questionId, answer: Answer) =>
      respond(() => {
        const { questions: asked, answers } = attempt(attemptId);
        const question = asked.find(({ id }) => id === questionId);
        if (!question) throw new ApiError(404, 'Pitanje nije u ovom kvizu.');
        if (answers.has(questionId)) throw new ApiError(409, 'Već si odgovorio/la na ovo pitanje.');
        const result = grade(question, answer);
        if (!result) throw new ApiError(400, 'Odgovor ne odgovara vrsti pitanja.');
        answers.set(questionId, result.correct);
        if (result.correct) missed.delete(questionId);
        else missed.add(questionId);
        return result;
      }),
    finishAttempt: (attemptId) =>
      respond(() => {
        const current = attempt(attemptId);
        const maxScore = current.questions.length;
        if (current.answers.size < maxScore) throw new ApiError(409, 'Odgovori na sva pitanja.');
        current.finished = true;
        const score = [...current.answers.values()].filter(Boolean).length;
        const passed = score / maxScore >= PASS;
        if (passed && current.start.kind === 'chapter') mastered.add(current.start.chapterId);
        if (passed && current.start.kind === 'final') finalPassed = true;
        return { score, maxScore, passed, enrollment: enrollment() };
      }),

    chat: () => respond(() => messages),
    sendChat: (_enrollmentId, content) =>
      respond(() => {
        enrollment();
        const status = chatStatus();
        if (!status.open) throw new ApiError(409, 'Razgovor trenutno nije dostupan.');
        if (!content.trim()) throw new ApiError(400, 'Poruka je prazna.');
        const reply = aiReplies[(messages.length / 2) % aiReplies.length]!;
        const saved = ([['student', content], ['assistant', reply]] as const).map(([role, text]): ChatMessage => ({
          id: `message-${nextId++}`,
          role,
          content: text,
          contextChapter: status.contextChapter,
          createdAt: new Date().toISOString(),
        }));
        messages.push(...saved);
        return { messages: saved, chat: chatStatus() };
      }),
  };
}

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);
