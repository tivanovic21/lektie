import type { QuestionDraft } from "./questionTypes";
export type { QuestionDraft } from "./questionTypes";

export function draftStorageKey(owner: string, bookId: string) {
  // Retain v1: previously saved choice questions are still valid.
  return `lektie:question-drafts:v1:${encodeURIComponent(owner)}:${bookId}`;
}

export function readDrafts(key: string): QuestionDraft[] {
  const stored = localStorage.getItem(key);
  if (!stored) return [];
  const questions: unknown = JSON.parse(stored);
  if (!Array.isArray(questions) || !questions.every(isQuestionDraft)) {
    throw new Error("Invalid local drafts");
  }
  // Split legacy multi-statement drafts without discarding any statements.
  // Stable derived IDs make repeated loads safe; storage changes only on save.
  const usedIds = new Set(questions.map((question) => question.id));
  return questions.flatMap((question) => {
    if (question.type !== "true_false" || question.statements.length === 1)
      return [question];
    return question.statements.map((statement, index) => {
      let id = question.id;
      if (index > 0) {
        id = `${question.id}-statement-${index}`;
        while (usedIds.has(id)) id += "-split";
        usedIds.add(id);
      }
      return { ...question, id, statements: [statement] };
    });
  });
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}
function item(value: unknown): boolean {
  return (
    record(value) &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.explanation === "string"
  );
}
function options(value: unknown, multiple = false): boolean {
  if (
    !Array.isArray(value) ||
    value.length < 2 ||
    !value.every(
      (option) => item(option) && typeof option.correct === "boolean",
    )
  )
    return false;
  const correctCount = value.filter((option) => option.correct).length;
  return multiple ? correctCount > 0 : correctCount === 1;
}

export function isQuestionDraft(value: unknown): value is QuestionDraft {
  if (
    !record(value) ||
    typeof value.id !== "string" ||
    (value.finalOnly !== undefined && typeof value.finalOnly !== "boolean") ||
    typeof value.chapterId !== "string" ||
    typeof value.prompt !== "string" ||
    typeof value.explanation !== "string" ||
    !Array.isArray(value.refs) ||
    !value.refs.length ||
    !value.refs.every(
      (ref) =>
        record(ref) &&
        typeof ref.chapterId === "string" &&
        Number.isInteger(ref.chapterNumber) &&
        (ref.quote === null || typeof ref.quote === "string"),
    )
  )
    return false;
  switch (value.type) {
    case "character_network":
      return (
        typeof value.center === "string" &&
        Array.isArray(value.relations) &&
        value.relations.length > 0 &&
        value.relations.every(
          (relation) =>
            record(relation) &&
            typeof relation.id === "string" &&
            typeof relation.character === "string" &&
            typeof relation.relation === "string" &&
            typeof relation.explanation === "string",
        )
      );
    case "connect_previous":
      return (
        typeof value.earlierChapterId === "string" && options(value.options)
      );
    case "exam_card":
      return (
        typeof value.modelAnswer === "string" &&
        typeof value.criteria === "string"
      );
    case "choice":
      return (
        typeof value.multiple === "boolean" &&
        options(value.options, value.multiple)
      );
    case "who_said":
      return typeof value.quote === "string" && options(value.options);
    case "true_false":
      return (
        Array.isArray(value.statements) &&
        value.statements.length > 0 &&
        value.statements.every(
          (statement) =>
            item(statement) && typeof statement.isTrue === "boolean",
        )
      );
    case "order":
      return (
        Array.isArray(value.events) &&
        value.events.length >= 2 &&
        value.events.every(item)
      );
    case "match_pairs":
      return (
        Array.isArray(value.pairs) &&
        value.pairs.length >= 2 &&
        value.pairs.every(
          (pair) =>
            record(pair) &&
            typeof pair.id === "string" &&
            typeof pair.left === "string" &&
            typeof pair.right === "string" &&
            typeof pair.explanation === "string",
        )
      );
    case "fill_blank":
      return (
        typeof value.text === "string" &&
        Array.isArray(value.blanks) &&
        value.blanks.length > 0 &&
        value.blanks.every(
          (blank) =>
            record(blank) &&
            typeof blank.id === "string" &&
            options(blank.options),
        )
      );
    default:
      return false;
  }
}
