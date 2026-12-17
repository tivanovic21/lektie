// Every Mobile API call the app makes. Until the API exists, each function returns sample data;
// to switch one over, uncomment its `http(...)` line and delete the sample lines below it.
import * as sample from './sample';
import type { Enrollment, Id } from './types/lektie';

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
  const ch = sample.chapters.find((c) => c.id === chapterId)!;
  sample.enrollment.readChapters = [...sample.enrollment.readChapters, ch.number];
  return { ...sample.enrollment };
}
