import type { Book } from "./catalog";
import type { QuestionDraft } from "./questionTypes";

export type Workflow = {
  finalIds: string[];
  approval: { snapshot: string; date: string } | null;
};

export function workflowKey(owner: string, bookId: string) {
  return `lektie:workflow:v1:${encodeURIComponent(owner)}:${bookId}`;
}

export function readWorkflow(key: string): Workflow {
  const raw = localStorage.getItem(key);
  if (!raw) return { finalIds: [], approval: null };
  const value = JSON.parse(raw);
  if (
    !value ||
    !Array.isArray(value.finalIds) ||
    !value.finalIds.every((id: unknown) => typeof id === "string") ||
    (value.approval !== null &&
      (!value.approval ||
        typeof value.approval.snapshot !== "string" ||
        typeof value.approval.date !== "string" ||
        !Number.isFinite(Date.parse(value.approval.date))))
  ) {
    throw new Error("Neispravni podaci lokalne provjere.");
  }
  return value;
}

export function finalQuestions(questions: QuestionDraft[], ids: string[]) {
  return questions.filter(
    (question) => question.finalOnly || ids.includes(question.id),
  );
}

// Approval applies to this exact content, never to a later edited version.
export function contentSnapshot(
  book: Book,
  questions: QuestionDraft[],
  ids: string[],
) {
  return JSON.stringify({
    book,
    questions,
    finalIds: [...new Set(ids)].sort(),
  });
}
