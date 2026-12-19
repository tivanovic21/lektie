import type { Book } from "./catalog";
import type { QuestionDraft } from "./questionTypes";
import { contentFromQuestion, validateContent } from "./questionEditor.ts";

export type ReviewIssue = {
  level: "error" | "note";
  message: string;
  chapterId: string;
  questionId?: string;
};

export function reviewBook(
  book: Book,
  questions: QuestionDraft[],
): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  for (const chapter of book.chapters) {
    const count = questions.filter(
      (question) => question.chapterId === chapter.id && !question.finalOnly,
    ).length;
    if (count < 6 || count > 10)
      issues.push({
        level: "note",
        chapterId: chapter.id,
        message: `${chapter.number}. poglavlje: broj zadataka je ${count}. Prezentacija predviđa 6–10 zadataka po kratkom kvizu.`,
      });
  }
  const seen = new Set<string>();
  for (const question of questions) {
    const chapter = book.chapters.find(
      (item) => item.id === question.chapterId,
    );
    const add = (message: string, level: ReviewIssue["level"] = "error") =>
      issues.push({
        level,
        message,
        chapterId: question.chapterId,
        questionId: question.id,
      });
    const prefix = chapter
      ? `${chapter.number}. poglavlje, „${question.prompt.slice(0, 60)}“`
      : "Zadatak bez pripadajućeg poglavlja";
    if (!chapter) {
      add(`${prefix}: odaberite važeće poglavlje.`);
      continue;
    }
    if (!question.prompt.trim() || !question.explanation.trim())
      add(`${prefix}: nedostaje pitanje ili opće objašnjenje.`);
    const invalid = validateContent(
      question.type,
      contentFromQuestion(question),
    );
    if (invalid) add(`${prefix}: ${invalid}`);
    if (!question.refs.length) add(`${prefix}: nedostaje poveznica na knjigu.`);
    for (const ref of question.refs) {
      const target = book.chapters.find((item) => item.id === ref.chapterId);
      if (!target || target.number !== ref.chapterNumber)
        add(`${prefix}: poveznica na poglavlje nije ispravna.`);
      else if (!question.finalOnly && target.number > chapter.number)
        add(`${prefix}: poveznica vodi na buduće poglavlje (moguć spojler).`);
    }
    if (question.type === "connect_previous") {
      const earlier = book.chapters.find(
        (item) => item.id === question.earlierChapterId,
      );
      if (!earlier || earlier.number >= chapter.number)
        add(`${prefix}: odaberite ranije poglavlje.`);
      if (
        !question.refs.some(
          (ref) => ref.chapterId === question.earlierChapterId,
        )
      )
        add(`${prefix}: nedostaje poveznica na odabrano ranije poglavlje.`);
    }
    if (question.type === "fill_blank" && question.blanks.length !== 1)
      add(`${prefix}: uređivač trenutačno podržava jedno prazno mjesto.`);
    const duplicateKey = `${question.chapterId}:${question.prompt.trim().toLocaleLowerCase("hr")}`;
    if (seen.has(duplicateKey))
      add(
        `${prefix}: isto pitanje ili uputa već postoji u poglavlju. Provjerite je li ponavljanje namjerno.`,
        "note",
      );
    seen.add(duplicateKey);
  }
  return issues;
}
