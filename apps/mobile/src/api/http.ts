import type {
  Answer, AnswerResult, Attempt, AttemptResult, Book, ChatMessage, ChatReply, Enrollment, Id, LoginRequest,
  NewAnswer, NewAttempt, NewEnrollment, Session, User,
} from '../types/lektie.ts';

/** status 0 = no connection. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function createHttpApi(baseUrl: string) {
  let token: string | null = null;

  async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    let response: Response;
    let json: { message?: string; data?: T } | null;
    try {
      response = await fetch(`${baseUrl}/api${path}`, {
        method,
        headers: {
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'omit', // the token is enough; a Studio cookie must not get in the way
      });
      const text = await response.text();
      json = parse(text);
    } catch {
      throw new ApiError(0, 'Nema veze s poslužiteljem.');
    }
    if (!response.ok || json?.data === undefined) {
      throw new ApiError(response.status, json?.message ?? 'Nešto je pošlo po krivu.');
    }
    return json.data;
  }

  return {
    setToken(value: string | null) {
      token = value;
    },

    login: (body: LoginRequest) => request<Session>('POST', '/auth/login', body),
    me: () => request<User>('GET', '/auth/me'),

    books: () => request<Book[]>('GET', '/books'),
    enroll: (body: NewEnrollment) => request<Enrollment>('POST', '/enrollments', body),
    /** null = the student has not picked a book yet. */
    currentEnrollment: () => request<Enrollment | null>('GET', '/enrollments/current'),
    markRead: (enrollmentId: Id, chapterId: Id) =>
      request<Enrollment>('POST', `/enrollments/${enrollmentId}/chapters/${chapterId}/read`),

    startAttempt: (enrollmentId: Id, body: NewAttempt) =>
      request<Attempt>('POST', `/enrollments/${enrollmentId}/attempts`, body),
    answer: (attemptId: Id, questionId: Id, answer: Answer) =>
      request<AnswerResult>('POST', `/attempts/${attemptId}/answers`, { questionId, answer } satisfies NewAnswer),
    finishAttempt: (attemptId: Id) => request<AttemptResult>('POST', `/attempts/${attemptId}/finish`),

    chat: (enrollmentId: Id) => request<ChatMessage[]>('GET', `/enrollments/${enrollmentId}/chat`),
    sendChat: (enrollmentId: Id, content: string) =>
      request<ChatReply>('POST', `/enrollments/${enrollmentId}/chat`, { content }),
  };
}

export type Api = ReturnType<typeof createHttpApi>;

function parse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null; // e.g. an HTML error page from a proxy
  }
}
