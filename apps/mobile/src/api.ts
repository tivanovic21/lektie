// Every Mobile API call the app makes. Until the API exists, each function returns sample data;
// to switch one over, uncomment its `http(...)` line and delete the sample lines below it.
import * as sample from './sample';
import * as sampleApi from './sampleApi';
import type {
  Answer,
  AnswerResult,
  Attempt,
  AttemptResult,
  Book,
  ChatMessage,
  ChatReply,
  ChildProgress,
  Enrollment,
  Id,
  LinkCode,
  LinkedParent,
  NewAttempt,
  NewEnrollment,
  ParentLock,
  Session,
  User,
} from './types/lektie';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8081/api';
let token: string | null = null;

/** Calls the Mobile API and unwraps its { message, data } envelope. `auth` overrides the logged-in user's token. */
export async function http<T>(
  method: string,
  path: string,
  body?: unknown,
  auth: string | null = token,
): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.message ?? `${method} ${path} -> ${res.status}`);
  return (json?.data ?? null) as T; // React Query does not accept undefined
}

export function setToken(value: string | null) {
  token = value;
}

// Login: `login` is the username (the API matches it case-insensitively).

export async function login(login: string, password: string): Promise<Session> {
  // return http('POST', '/auth/login', { login, password });
  return sampleApi.login(login, password);
}

/** Published books to choose from. */
export async function getBooks(): Promise<Book[]> {
  // return http('GET', '/books');
  return [sample.book];
}

/** The book being read now; null until the student picks one. */
export async function getEnrollment(): Promise<Enrollment | null> {
  // return http('GET', '/enrollments/current');
  return sampleApi.currentEnrollment(token);
}

export async function createEnrollment(enrollment: NewEnrollment): Promise<Enrollment> {
  // return http('POST', '/enrollments', enrollment);
  return sampleApi.enroll(token, enrollment);
}

export async function markChapterRead(enrollmentId: Id, chapterId: Id): Promise<Enrollment> {
  // return http('POST', `/enrollments/${enrollmentId}/chapters/${chapterId}/read`);
  return sampleApi.markRead(enrollmentId, chapterId);
}

// Quiz: start an attempt -> answer each question once (the API grades) -> finish.

export async function startAttempt(enrollmentId: Id, attempt: NewAttempt): Promise<Attempt> {
  // return http('POST', `/enrollments/${enrollmentId}/attempts`, attempt);
  return sampleApi.start(enrollmentId, attempt);
}

export async function answerQuestion(
  attemptId: Id,
  questionId: Id,
  answer: Answer,
): Promise<AnswerResult> {
  // return http('POST', `/attempts/${attemptId}/answers`, { questionId, answer });
  return sampleApi.answer(attemptId, questionId, answer);
}

export async function finishAttempt(attemptId: Id): Promise<AttemptResult> {
  // return http('POST', `/attempts/${attemptId}/finish`);
  return sampleApi.finish(attemptId);
}

// AI chat: the API checks ai_enabled and the daily limit, and only gives the AI chapters 1..N.
// The app sends only the message text: never the student's name, age or school (rule 5).

export async function getChat(enrollmentId: Id): Promise<ChatMessage[]> {
  // return http('GET', `/enrollments/${enrollmentId}/chat`);
  return sampleApi.chatHistory(enrollmentId);
}

export async function sendChat(enrollmentId: Id, content: string): Promise<ChatReply> {
  // return http('POST', `/enrollments/${enrollmentId}/chat`, { content });
  return sampleApi.sendChat(enrollmentId, content);
}

// Parent: sees linked children and turns the AI on or off (rule 5: only a linked parent may).
// On the child's phone these run with the token from unlockParent, never with the child's own token.

export async function getChildren(parentToken?: string): Promise<ChildProgress[]> {
  // return http('GET', '/parent/children', undefined, parentToken);
  return sampleApi.children();
}

export async function setAiEnabled(studentId: Id, enabled: boolean, parentToken?: string): Promise<User> {
  // return http('PUT', `/parent/children/${studentId}/ai`, { enabled }, parentToken);
  return sampleApi.setAiEnabled(studentId, enabled);
}

/** A new exam date. The API plans the unread chapters again. */
export async function setExamDate(studentId: Id, examDate: string, parentToken?: string): Promise<Enrollment> {
  // return http('PUT', `/parent/children/${studentId}/exam-date`, { examDate }, parentToken);
  return sampleApi.setExamDate(studentId, examDate);
}

/** A parent's own reading goal. Students can't do this: their exam date is the parent's to change. */
export async function setGoalDate(enrollmentId: Id, examDate: string): Promise<Enrollment> {
  // return http('PUT', `/enrollments/${enrollmentId}/exam-date`, { examDate });
  return sampleApi.setGoalDate(enrollmentId, examDate);
}

// Connecting a child: the parent creates a one-time code, the child types it and confirms.

export async function createLinkCode(): Promise<LinkCode> {
  // return http('POST', '/parent/link-codes');
  return sampleApi.createLinkCode();
}

export async function removeChild(studentId: Id): Promise<void> {
  // return http('DELETE', `/parent/children/${studentId}`);
  return sampleApi.removeChild(studentId);
}

export async function getParents(): Promise<LinkedParent[]> {
  // return http('GET', '/parent-links');
  return sampleApi.parents(token);
}

export async function checkLinkCode(code: string): Promise<LinkedParent> {
  // return http('POST', '/parent-links/check', { code });
  return sampleApi.checkLinkCode(code);
}

export async function linkParent(code: string): Promise<LinkedParent[]> {
  // return http('POST', '/parent-links', { code });
  return sampleApi.linkParent(code, token);
}

// Parent lock on the child's phone (optional, for families that share one phone).

export async function getParentLock(): Promise<ParentLock> {
  // return http('GET', '/parent-lock');
  return sampleApi.parentLock();
}

export async function unlockParent(pin: string): Promise<Session> {
  // return http('POST', '/parent-lock/unlock', { pin });
  return sampleApi.unlockParent(pin);
}

export async function setParentPin(pin: string, parentToken: string): Promise<void> {
  // return http('PUT', '/parent/pin', { pin }, parentToken);
  return sampleApi.setParentPin(pin);
}
