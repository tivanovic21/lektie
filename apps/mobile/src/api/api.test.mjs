// pnpm --filter @lektie/mobile test
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createMockApi } from '../mocks/api.ts';
import { grade, toQuizQuestion } from '../mocks/grading.ts';
import { book, questions } from '../mocks/hlapic.ts';
import { createHttpApi } from './http.ts';

const status = (code) => (error) => error.status === code;
const correct = (question) => {
  const empty = { selected: [], values: {}, order: [], pairs: {}, blanks: {} };
  return grade(question, empty).solution;
};
const wrong = {
  choice: { selected: [] },
  who_said: { selected: [] },
  true_false: { values: {} },
  order: { order: [] },
  match_pairs: { pairs: {} },
  fill_blank: { blanks: {} },
};

async function enrolled(options) {
  const api = createMockApi({ delayMs: 0, ...options });
  const { token } = await api.login({ login: 'ana', password: 'x' });
  api.setToken(token);
  return { api, start: await api.enroll({ bookId: book.id, examDate: '2099-01-01' }) };
}

async function solve(api, attempt, pick) {
  for (const { id } of attempt.questions) {
    const question = questions.find((q) => q.id === id);
    await api.answer(attempt.id, id, pick(question));
  }
  return api.finishAttempt(attempt.id);
}

test('every question type: no answers in the quiz, right and wrong graded', () => {
  assert.equal(new Set(questions.map((q) => q.type)).size, 6);
  for (const question of questions) {
    const json = JSON.stringify(toQuizQuestion(question));
    for (const key of ['correct', 'isTrue', 'explanation', 'refs', 'rightId']) {
      assert.ok(!json.includes(`"${key}"`), `${question.id} leaks ${key}`);
    }
    const right = grade(question, correct(question));
    assert.ok(right.correct, question.id);
    assert.ok(!grade(question, wrong[question.type]).correct, question.id);
    assert.equal(new Set(right.items.map((item) => item.id)).size, right.items.length);
    assert.ok(right.items.every((item) => item.explanation));
    const other = question.type === 'order' ? wrong.choice : wrong.order;
    assert.equal(grade(question, other), null);
  }
});

test('picking too many options is wrong', () => {
  const question = questions[0];
  const all = { selected: question.options.map((option) => option.id) };
  assert.equal(grade(question, all).correct, false);
});

test('whole flow: read, quiz, review, final', async () => {
  const { api, start } = await enrolled();
  const [first, second] = start.chapters;
  assert.deepEqual(start.nextStep, { kind: 'read', chapterId: first.id });
  await assert.rejects(api.markRead(start.id, second.id), status(409));
  await assert.rejects(api.startAttempt(start.id, { kind: 'chapter', chapterId: first.id }), status(409));
  await assert.rejects(api.startAttempt(start.id, { kind: 'final' }), status(409));

  const read = await api.markRead(start.id, first.id);
  assert.deepEqual(read.nextStep, { kind: 'chapter_quiz', chapterId: first.id });

  const failed = await api.startAttempt(start.id, { kind: 'chapter', chapterId: first.id });
  await assert.rejects(api.finishAttempt(failed.id), status(409));
  const failure = await solve(api, failed, (question) => wrong[question.type]);
  assert.equal(failure.passed, false);
  assert.equal(failure.enrollment.reviewDue, failed.questions.length);
  await assert.rejects(api.finishAttempt(failed.id), status(409));

  const review = await api.startAttempt(start.id, { kind: 'review' });
  await api.answer(review.id, review.questions[0].id, wrong.choice);
  await assert.rejects(api.answer(review.id, review.questions[0].id, wrong.choice), status(409));

  for (const chapter of [first, second]) {
    await api.markRead(start.id, chapter.id);
    const attempt = await api.startAttempt(start.id, { kind: 'chapter', chapterId: chapter.id });
    const result = await solve(api, attempt, correct);
    assert.ok(result.passed);
    assert.equal(result.enrollment.chapters.find(({ id }) => id === chapter.id).status, 'mastered');
  }

  const final = await api.startAttempt(start.id, { kind: 'final' });
  const result = await solve(api, final, correct);
  assert.deepEqual(result.enrollment.nextStep, { kind: 'done' });
  assert.equal(result.enrollment.reviewDue, 0);
});

test('chat: closed before reading, knows the last read chapter, stops at the limit', async () => {
  const { api, start } = await enrolled();
  assert.deepEqual(start.chat, { open: false, reason: 'NOTHING_READ' });
  await assert.rejects(api.sendChat(start.id, 'Bok'), status(409));
  const { chat } = await api.markRead(start.id, start.chapters[0].id);
  assert.equal(chat.contextChapter, 1);
  let reply;
  for (let i = 0; i < chat.remainingToday; i++) reply = await api.sendChat(start.id, 'Bok');
  assert.deepEqual(reply.chat, { open: false, reason: 'DAILY_LIMIT' });
  await assert.rejects(api.sendChat(start.id, 'Bok'), status(409));
  assert.equal((await api.chat(start.id)).length, 20);

  const off = await enrolled({ aiEnabled: false });
  assert.deepEqual(off.start.chat, { open: false, reason: 'AI_DISABLED' });
});

test('login and exam date are checked', async () => {
  const api = createMockApi({ delayMs: 0 });
  await assert.rejects(api.me(), status(401));
  await assert.rejects(api.login({ login: ' ', password: 'x' }), status(401));
  api.setToken('mock');
  assert.equal(await api.currentEnrollment(), null);
  for (const examDate of ['2020-01-01', 'sutra', '2099-99-99']) {
    await assert.rejects(api.enroll({ bookId: book.id, examDate }), status(400));
  }
});

test('http: token, envelope and errors', async () => {
  const server = createServer((req, res) => {
    if (req.url === '/api/auth/me') {
      return res.end(JSON.stringify({ message: 'OK', data: { auth: req.headers.authorization } }));
    }
    if (req.url === '/api/enrollments/current') return res.end('{"message":"OK","data":null}');
    if (req.url === '/api/books') return res.writeHead(502).end('<html>');
    res.writeHead(401).end('{"message":"Invalid credentials","data":null}');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const api = createHttpApi(`http://127.0.0.1:${server.address().port}`);
  api.setToken('abc');
  assert.deepEqual(await api.me(), { auth: 'Bearer abc' });
  assert.equal(await api.currentEnrollment(), null);
  await assert.rejects(api.books(), status(502));
  await assert.rejects(api.login({ login: 'a', password: 'b' }), { status: 401, message: 'Invalid credentials' });
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  await assert.rejects(api.books(), status(0));
});
