import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contentSnapshot,
  finalQuestions,
  readWorkflow,
  workflowKey,
} from "../src/features/books/workflow.ts";
import type { QuestionDraft } from "../src/features/books/questionTypes.ts";

const book = {
  id: "b",
  slug: "book",
  title: "Book",
  author: "Author",
  chapters: [{ id: "c", number: 1, title: "Chapter" }],
};
const question: QuestionDraft = {
  id: "q",
  chapterId: "c",
  prompt: "Question",
  explanation: "Reason",
  refs: [{ chapterId: "c", chapterNumber: 1, quote: null }],
  type: "exam_card",
  modelAnswer: "Answer",
  criteria: "Criteria",
};

test("final quiz combines selected chapter questions and final-only questions without duplication", () => {
  const finalOnly = { ...question, id: "f", finalOnly: true };
  assert.deepEqual(finalQuestions([question, finalOnly], []), [finalOnly]);
  assert.deepEqual(
    finalQuestions([question, finalOnly], ["q", "f", "q", "missing"]),
    [question, finalOnly],
  );
});

test("approval snapshot changes whenever content or quiz selection changes", () => {
  const original = contentSnapshot(book, [question], ["q"]);
  assert.equal(original, contentSnapshot(book, [question], ["q", "q"]));
  assert.notEqual(
    original,
    contentSnapshot(book, [{ ...question, explanation: "Edited" }], ["q"]),
  );
  assert.notEqual(
    original,
    contentSnapshot(book, [{ ...question, finalOnly: true }], ["q"]),
  );
  assert.notEqual(original, contentSnapshot(book, [question], []));
  assert.notEqual(
    original,
    contentSnapshot({ ...book, title: "Edited" }, [question], ["q"]),
  );
  assert.notEqual(workflowKey("a", "b"), workflowKey("other", "b"));
});

test("workflow storage validates saved data and rejects corrupt approvals", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let raw: string | null = null;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => raw },
  });
  try {
    assert.deepEqual(readWorkflow("test"), { finalIds: [], approval: null });
    const value = {
      finalIds: ["q"],
      approval: {
        snapshot: contentSnapshot(book, [question], ["q"]),
        date: new Date().toISOString(),
      },
    };
    raw = JSON.stringify(value);
    assert.deepEqual(readWorkflow("test"), value);
    raw = JSON.stringify({
      ...value,
      approval: { snapshot: "x", date: "invalid" },
    });
    assert.throws(() => readWorkflow("test"));
    raw = "{";
    assert.throws(() => readWorkflow("test"));
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
