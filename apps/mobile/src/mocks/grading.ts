// Stands in for the Mobile API's grading until it exists. Delete together with src/mocks/.
import type { Answer, AnswerResult, Choice, ItemResult, Option, Question, QuizQuestion } from '../types/lektie.ts';

function shuffle<T>(list: T[]): T[] {
  return list
    .map((item) => ({ item, key: Math.random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ item }) => item);
}

const choice = ({ id, text }: Choice): Choice => ({ id, text });
const choices = (items: Choice[]) => shuffle(items.map(choice));

/** Drops everything that gives the answer away. */
export function toQuizQuestion(question: Question): QuizQuestion {
  const { id, prompt } = question;
  switch (question.type) {
    case 'choice':
      return { id, prompt, type: 'choice', multiple: question.multiple, options: choices(question.options) };
    case 'who_said':
      return { id, prompt, type: 'who_said', quote: question.quote, options: choices(question.options) };
    case 'true_false':
      return { id, prompt, type: 'true_false', statements: question.statements.map(choice) };
    case 'order':
      return { id, prompt, type: 'order', events: choices(question.events) };
    case 'match_pairs':
      return {
        id,
        prompt,
        type: 'match_pairs',
        left: shuffle(question.pairs.map((pair) => ({ id: pair.id, text: pair.left }))),
        right: shuffle(question.pairs.map((pair) => ({ id: pair.rightId, text: pair.right }))),
      };
    case 'fill_blank':
      return {
        id,
        prompt,
        type: 'fill_blank',
        text: question.text,
        blanks: question.blanks.map((blank) => ({ id: blank.id, options: choices(blank.options) })),
      };
  }
}

const gradeOption = (option: Option, picked: boolean): ItemResult => ({
  id: option.id,
  result: picked ? (option.correct ? 'right' : 'wrong') : option.correct ? 'missed' : 'neutral',
  explanation: option.explanation,
});

const gradeItem = (item: { id: string; explanation: string }, right: boolean): ItemResult => ({
  id: item.id,
  result: right ? 'right' : 'wrong',
  explanation: item.explanation,
});

/** Items and solution, or null when the answer does not fit the question type. */
function gradeItems(question: Question, answer: Answer): Pick<AnswerResult, 'items' | 'solution'> | null {
  switch (question.type) {
    case 'choice':
    case 'who_said':
      if (!('selected' in answer)) return null;
      return {
        items: question.options.map((option) => gradeOption(option, answer.selected.includes(option.id))),
        solution: { selected: question.options.filter((option) => option.correct).map((option) => option.id) },
      };
    case 'true_false':
      if (!('values' in answer)) return null;
      return {
        items: question.statements.map((s) => gradeItem(s, answer.values[s.id] === s.isTrue)),
        solution: { values: Object.fromEntries(question.statements.map((s) => [s.id, s.isTrue])) },
      };
    case 'order':
      if (!('order' in answer)) return null;
      return {
        items: question.events.map((event, i) => gradeItem(event, answer.order[i] === event.id)),
        solution: { order: question.events.map((event) => event.id) },
      };
    case 'match_pairs':
      if (!('pairs' in answer)) return null;
      return {
        items: question.pairs.map((pair) => gradeItem(pair, answer.pairs[pair.id] === pair.rightId)),
        solution: { pairs: Object.fromEntries(question.pairs.map((pair) => [pair.id, pair.rightId])) },
      };
    case 'fill_blank':
      if (!('blanks' in answer)) return null;
      return {
        items: question.blanks.flatMap((blank) =>
          blank.options.map((option) => gradeOption(option, answer.blanks[blank.id] === option.id)),
        ),
        solution: {
          blanks: Object.fromEntries(
            question.blanks.map((blank) => [blank.id, blank.options.find((option) => option.correct)!.id]),
          ),
        },
      };
  }
}

export function grade(question: Question, answer: Answer): AnswerResult | null {
  const graded = gradeItems(question, answer);
  return (
    graded && {
      correct: graded.items.every((item) => item.result === 'right' || item.result === 'neutral'),
      explanation: question.explanation,
      items: graded.items,
      solution: graded.solution,
      refs: question.refs,
    }
  );
}
