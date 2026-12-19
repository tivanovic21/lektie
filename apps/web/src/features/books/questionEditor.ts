import type {
  QuestionBody,
  QuestionDraft,
  QuestionType,
} from "./questionTypes";

export type EditorRow = {
  id: string;
  text: string;
  right: string;
  explanation: string;
  correct: boolean;
};
export type EditorContent = {
  rows: EditorRow[];
  text: string;
  multiple: boolean;
};

export function newRow(): EditorRow {
  return {
    id: crypto.randomUUID(),
    text: "",
    right: "",
    explanation: "",
    correct: false,
  };
}
export function emptyContent(type: QuestionType): EditorContent {
  return {
    rows: Array.from(
      {
        length:
          type === "true_false" || type === "exam_card"
            ? 1
            : type === "match_pairs" || type === "order"
              ? 3
              : 4,
      },
      newRow,
    ),
    text: "",
    multiple: false,
  };
}
export function contentFromQuestion(question: QuestionDraft): EditorContent {
  const base = { text: "", multiple: false };
  switch (question.type) {
    case "character_network":
      return {
        ...base,
        text: question.center,
        rows: question.relations.map((relation) => ({
          id: relation.id,
          text: relation.character,
          right: relation.relation,
          explanation: relation.explanation,
          correct: false,
        })),
      };
    case "connect_previous":
      return {
        ...base,
        text: question.earlierChapterId,
        rows: question.options.map((option) => ({ ...option, right: "" })),
      };
    case "exam_card":
      return {
        ...base,
        rows: [
          {
            id: "answer",
            text: question.modelAnswer,
            right: "",
            explanation: question.criteria,
            correct: false,
          },
        ],
      };
    case "choice":
      return {
        ...base,
        multiple: question.multiple,
        rows: question.options.map((option) => ({ ...option, right: "" })),
      };
    case "who_said":
      return {
        ...base,
        text: question.quote,
        rows: question.options.map((option) => ({ ...option, right: "" })),
      };
    case "true_false":
      return {
        ...base,
        rows: question.statements.map((statement) => ({
          ...statement,
          right: "",
          correct: statement.isTrue,
        })),
      };
    case "order":
      return {
        ...base,
        rows: question.events.map((event) => ({
          ...event,
          right: "",
          correct: false,
        })),
      };
    case "match_pairs":
      return {
        ...base,
        rows: question.pairs.map((pair) => ({
          ...pair,
          text: pair.left,
          correct: false,
        })),
      };
    case "fill_blank":
      return {
        ...base,
        text: question.text,
        rows: question.blanks[0].options.map((option) => ({
          ...option,
          right: "",
        })),
      };
  }
}

export function toQuestionBody(
  type: QuestionType,
  content: EditorContent,
): QuestionBody {
  const items = content.rows.map((row) => ({
    id: row.id,
    text: row.text.trim(),
    explanation: row.explanation.trim(),
  }));
  const options = items.map((item, index) => ({
    ...item,
    correct: content.rows[index].correct,
  }));
  switch (type) {
    case "character_network":
      return {
        type,
        center: content.text.trim(),
        relations: content.rows.map((row) => ({
          id: row.id,
          character: row.text.trim(),
          relation: row.right.trim(),
          explanation: row.explanation.trim(),
        })),
      };
    case "connect_previous":
      return { type, earlierChapterId: content.text, options };
    case "exam_card":
      return {
        type,
        modelAnswer: items[0].text,
        criteria: items[0].explanation,
      };
    case "choice":
      return { type, multiple: content.multiple, options };
    case "who_said":
      return { type, quote: content.text.trim(), options };
    case "true_false":
      return {
        type,
        statements: items.map((item, index) => ({
          ...item,
          isTrue: content.rows[index].correct,
        })),
      };
    case "order":
      return { type, events: items };
    case "match_pairs":
      return {
        type,
        pairs: content.rows.map((row) => ({
          id: row.id,
          left: row.text.trim(),
          right: row.right.trim(),
          explanation: row.explanation.trim(),
        })),
      };
    case "fill_blank":
      return {
        type,
        text: content.text.trim(),
        blanks: [{ id: "b1", options }],
      };
  }
}

export function validateContent(
  type: QuestionType,
  content: EditorContent,
): string | null {
  const minimum = ["true_false", "exam_card", "character_network"].includes(
    type,
  )
    ? 1
    : 2;
  if (content.rows.length < minimum || content.rows.length > 12)
    return `Broj stavki mora biti između ${minimum} i 12.`;
  if (type === "exam_card" && content.rows.length !== 1)
    return "Ispitna kartica mora imati jedan primjer odgovora.";
  if (
    ["character_network", "connect_previous"].includes(type) &&
    !content.text.trim()
  )
    return "Unesite središnji lik ili odaberite ranije poglavlje.";
  if (
    type === "character_network" &&
    content.rows.some(
      (row) =>
        row.text.trim().toLocaleLowerCase("hr") ===
        content.text.trim().toLocaleLowerCase("hr"),
    )
  )
    return "Središnji lik ne može biti povezan sam sa sobom.";
  if (type === "true_false" && content.rows.length !== 1)
    return "Zadatak točno/netočno mora sadržavati točno jednu tvrdnju.";
  if (
    content.rows.some(
      (row) =>
        !row.text.trim() ||
        !row.explanation.trim() ||
        (["match_pairs", "character_network"].includes(type) &&
          !row.right.trim()),
    )
  )
    return "Ispunite tekst i objašnjenje svake stavke.";
  if (["who_said", "fill_blank"].includes(type) && !content.text.trim())
    return "Unesite citat ili rečenicu zadatka.";
  if (
    type === "fill_blank" &&
    (content.text.match(/\{\{b1\}\}/g)?.length !== 1 ||
      /\{\{(?!b1\}\})/.test(content.text))
  )
    return "U rečenici označite točno jedno prazno mjesto oznakom {{b1}}.";
  const normalized = content.rows.map((row) =>
    row.text.trim().toLocaleLowerCase("hr"),
  );
  if (new Set(normalized).size !== normalized.length)
    return "Svaka stavka mora imati različit tekst.";
  if (
    type === "match_pairs" &&
    new Set(content.rows.map((row) => row.right.trim().toLocaleLowerCase("hr")))
      .size !== content.rows.length
  )
    return "Desne strane parova moraju se razlikovati.";
  if (["choice", "who_said", "fill_blank", "connect_previous"].includes(type)) {
    const count = content.rows.filter((row) => row.correct).length;
    if (type === "choice" && content.multiple ? count < 1 : count !== 1)
      return "Označite točan odgovor (ili više njih za višestruki odabir).";
  }
  return null;
}
