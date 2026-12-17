// Every Mobile API call the app makes. Until the API exists, each function returns sample data;
// to switch one over, uncomment its `http(...)` line and delete the sample lines below it.
import * as sample from './sample';
import * as sampleApi from './sampleApi';
import type {
  Answer,
  AnswerResult,
  Attempt,
  AttemptResult,
  ChatMessage,
  ChatReply,
  Enrollment,
  Id,
  NewAttempt,
} from './types/lektie';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8081/api';
let token: string | null = null;

export async function http<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}`);
  return res.status === 204 ? (undefined as T) : res.json();
}

export function setToken(value: string | null) {
  token = value;
}

export async function getEnrollment(): Promise<Enrollment> {
  // return http('GET', '/enrollments/current');
  return { ...sample.enrollment };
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
