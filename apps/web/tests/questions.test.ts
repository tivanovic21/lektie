import { test } from "node:test";
import assert from "node:assert/strict";
import {
  emptyContent,
  contentFromQuestion,
  toQuestionBody,
  validateContent,
} from "../src/features/books/questionEditor.ts";
import { isQuestionDraft, readDrafts } from "../src/features/books/drafts.ts";
import {
  questionTypes,
  type QuestionDraft,
  type QuestionType,
} from "../src/features/books/questionTypes.ts";
import { reviewBook } from "../src/features/books/review.ts";

const book = {
  id: "book",
  slug: "book",
  title: "Book",
  author: "Author",
  chapters: [
    { id: "ch-1", number: 1, title: "One" },
    { id: "ch-2", number: 2, title: "Two" },
  ],
};
function makeQuestion(type: QuestionType): QuestionDraft {
  const content = emptyContent(type);
  content.rows.forEach((row, index) =>
    Object.assign(row, {
      text: `Text ${index}`,
      right: `Relation ${index}`,
      explanation: `Reason ${index}`,
      correct: index === 0,
    }),
  );
  content.text =
    type === "fill_blank"
      ? "Text {{b1}}."
      : type === "connect_previous"
        ? "ch-1"
        : "Center";
  assert.equal(validateContent(type, content), null);
  return {
    ...toQuestionBody(type, content),
    id: type,
    chapterId: "ch-2",
    prompt: `Prompt ${type}`,
    explanation: "Reason",
    refs: [
      { chapterId: "ch-2", chapterNumber: 2, quote: null },
      ...(type === "connect_previous"
        ? [{ chapterId: "ch-1", chapterNumber: 1, quote: null }]
        : []),
    ],
  };
}

test("all nine types survive storage and editing without losing content", () => {
  for (const { type } of questionTypes) {
    const question = makeQuestion(type);
    assert.ok(isQuestionDraft(JSON.parse(JSON.stringify(question))), type);
    assert.deepEqual(
      toQuestionBody(type, contentFromQuestion(question)),
      toQuestionBody(
        type,
        contentFromQuestion(JSON.parse(JSON.stringify(question))),
      ),
      type,
    );
    assert.equal(
      reviewBook(book, [question]).filter((issue) => issue.level === "error")
        .length,
      0,
      type,
    );
  }
});

test("true/false accepts only one statement and legacy drafts split without loss", () => {
  assert.equal(emptyContent("true_false").rows.length, 1);
  const content = emptyContent("true_false");
  content.rows.push({ ...content.rows[0], id: "second" });
  assert.match(validateContent("true_false", content)!, /jednu tvrdnju/);
  const question = makeQuestion("true_false");
  assert.equal(question.type, "true_false");
  if (question.type !== "true_false") throw new Error("Wrong fixture");
  question.statements.push({
    ...question.statements[0],
    id: "other",
    text: "Other",
    isTrue: false,
  });
  const stored = JSON.stringify([question]);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => stored },
  });
  try {
    const first = readDrafts("test");
    const second = readDrafts("test");
    assert.equal(first.length, 2);
    assert.deepEqual(first, second);
    assert.equal(new Set(first.map((item) => item.id)).size, 2);
    assert.deepEqual(
      first.flatMap((item) =>
        item.type === "true_false" ? item.statements : [],
      ),
      question.statements,
    );
    assert.deepEqual(
      first.map((item) => item.refs),
      [question.refs, question.refs],
    );
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("review detects missing explanations, invalid references and future chapter links", () => {
  const question = makeQuestion("connect_previous");
  if (question.type !== "connect_previous") throw new Error("Wrong fixture");
  question.chapterId = "ch-1";
  question.earlierChapterId = "ch-2";
  question.explanation = "";
  question.options[0].explanation = "";
  question.refs.push({ chapterId: "missing", chapterNumber: 4, quote: null });
  const issues = reviewBook(book, [question]);
  assert.ok(issues.some((issue) => issue.message.includes("buduće poglavlje")));
  assert.ok(issues.some((issue) => issue.message.includes("ranije poglavlje")));
  assert.ok(issues.some((issue) => issue.message.includes("objašnjenje")));
  assert.ok(issues.some((issue) => issue.message.includes("nije ispravna")));
});

test("network rejects a self-relation and exam cards require criteria", () => {
  const network = contentFromQuestion(makeQuestion("character_network"));
  network.rows[0].text = network.text;
  assert.match(validateContent("character_network", network)!, /sam sa sobom/);
  const exam = contentFromQuestion(makeQuestion("exam_card"));
  exam.rows[0].explanation = " ";
  assert.ok(validateContent("exam_card", exam));
});

test("final-only questions remain compatible with drafts and do not count toward chapter quizzes", () => {
  const question = { ...makeQuestion("choice"), finalOnly: true };
  assert.ok(isQuestionDraft(question));
  assert.equal(isQuestionDraft({ ...question, finalOnly: "yes" }), false);
  const notes = reviewBook(book, [question]);
  assert.ok(
    notes.some(
      (issue) =>
        issue.chapterId === "ch-2" &&
        issue.message.includes("broj zadataka je 0"),
    ),
  );
});
