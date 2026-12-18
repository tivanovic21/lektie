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
  NewAttempt,
  NewEnrollment,
  Session,
  User,
} from './types/lektie';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8081/api';
let token: string | null = null;

/** Calls the Mobile API and unwraps its { message, data } envelope. */
export async function http<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
  return sampleApi.enroll(enrollment);
}

export async function markChapterRead(enrollmentId: Id, chapterId: Id): Promise<Enrollment> {
  // return http('POST', `/enrollments/${enrollmentId}/chapters/${chapterId}/read`);
  return sampleApi.markRead(chapterId);
}

// Quiz: start an attempt -> answer each question once (the API grades) -> finish.

export async function startAttempt(enrollmentId: Id, attempt: NewAttempt): Promise<Attempt> {
  // return http('POST', `/enrollments/${enrollmentId}/attempts`, attempt);
  return sampleApi.start(attempt);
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
  return sampleApi.chatHistory();
}

export async function sendChat(enrollmentId: Id, content: string): Promise<ChatReply> {
  // return http('POST', `/enrollments/${enrollmentId}/chat`, { content });
  return sampleApi.sendChat(content);
}

// Parent: sees linked children and turns the AI on or off (rule 5: only a linked parent may).

export async function getChildren(): Promise<ChildProgress[]> {
  // return http('GET', '/parent/children');
  return sampleApi.children();
}

export async function setAiEnabled(studentId: Id, enabled: boolean): Promise<User> {
  // return http('PUT', `/parent/children/${studentId}/ai`, { enabled });
  return sampleApi.setAiEnabled(enabled);
}
