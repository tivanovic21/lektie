export type Item = { id: string; text: string; explanation: string };
export type Option = Item & { correct: boolean };

// The first six types match the mobile API. The final three are local Studio
// extensions until equivalent backend/mobile contracts are implemented.
export type QuestionBody =
  | {
      type: "character_network";
      center: string;
      relations: {
        id: string;
        character: string;
        relation: string;
        explanation: string;
      }[];
    }
  | { type: "connect_previous"; earlierChapterId: string; options: Option[] }
  | { type: "exam_card"; modelAnswer: string; criteria: string }
  | { type: "choice"; multiple: boolean; options: Option[] }
  | { type: "who_said"; quote: string; options: Option[] }
  | { type: "true_false"; statements: (Item & { isTrue: boolean })[] }
  | { type: "order"; events: Item[] }
  | {
      type: "match_pairs";
      pairs: { id: string; left: string; right: string; explanation: string }[];
    }
  | {
      type: "fill_blank";
      text: string;
      blanks: { id: string; options: Option[] }[];
    };

export type QuestionType = QuestionBody["type"];
export type QuestionDraft = QuestionBody & {
  id: string;
  finalOnly?: boolean;
  chapterId: string;
  prompt: string;
  explanation: string;
  refs: { chapterId: string; chapterNumber: number; quote: string | null }[];
};

export const questionTypes: {
  type: QuestionType;
  label: string;
  icon: string;
  hint: string;
}[] = [
  {
    type: "choice",
    label: "Odaberi odgovor",
    icon: "☝",
    hint: "Označite jedan ili više točnih odgovora.",
  },
  {
    type: "true_false",
    label: "Točno / netočno",
    icon: "✓",
    hint: "Unesite jednu tvrdnju i odredite je li točna ili netočna.",
  },
  {
    type: "order",
    label: "Poredaj događaje",
    icon: "↕",
    hint: "Unesite događaje točnim redoslijedom. Učeniku se redoslijed miješa.",
  },
  {
    type: "who_said",
    label: "Tko je to rekao?",
    icon: "❞",
    hint: "Unesite citat i označite lik koji ga je izgovorio.",
  },
  {
    type: "match_pairs",
    label: "Spoji parove",
    icon: "↔",
    hint: "Svaki red predstavlja jedan točan par.",
  },
  {
    type: "fill_blank",
    label: "Dopuni rečenicu",
    icon: "✎",
    hint: "Mjesto koje nedostaje označite s {{b1}}, zatim unesite ponuđene odgovore.",
  },
  {
    type: "character_network",
    label: "Mreža likova",
    icon: "♧",
    hint: "Odaberite središnji lik i opišite njegove odnose s drugim likovima.",
  },
  {
    type: "connect_previous",
    label: "Poveži s ranijim",
    icon: "↶",
    hint: "Povežite trenutačno poglavlje s ranijim i označite jedan točan odgovor.",
  },
  {
    type: "exam_card",
    label: "Ispitna kartica",
    icon: "▤",
    hint: "Postavite otvoreno pitanje, primjer odgovora i kriterije za provjeru.",
  },
];

export function questionLabel(question: QuestionDraft) {
  if (question.type === "choice")
    return question.multiple ? "Odaberi više" : "Odaberi jedan";
  return questionTypes.find((item) => item.type === question.type)!.label;
}
