import {
  newRow,
  type EditorContent,
  type EditorRow,
} from "../../../features/books/questionEditor";
import type { Chapter } from "../../../features/books/catalog";
import type { QuestionType } from "../../../features/books/questionTypes";

type Props = {
  type: QuestionType;
  earlierChapters: Chapter[];
  content: EditorContent;
  onChange: (content: EditorContent) => void;
};

export default function QuestionFields({
  type,
  content,
  onChange,
  earlierChapters,
}: Props) {
  const selectable = [
    "choice",
    "who_said",
    "fill_blank",
    "connect_previous",
  ].includes(type);
  const multiple = type === "choice" && content.multiple;
  const minimum = ["true_false", "exam_card", "character_network"].includes(
    type,
  )
    ? 1
    : 2;
  const rowLabel =
    type === "character_network"
      ? "Povezani lik"
      : type === "exam_card"
        ? "Primjer odgovora"
        : type === "match_pairs"
          ? "Par"
          : type === "order"
            ? "Događaj"
            : type === "true_false"
              ? "Tvrdnja"
              : "Odgovor";
  function update(id: string, changes: Partial<EditorRow>) {
    onChange({
      ...content,
      rows: content.rows.map((row) =>
        row.id === id ? { ...row, ...changes } : row,
      ),
    });
  }
  function move(index: number, direction: number) {
    const rows = [...content.rows];
    [rows[index], rows[index + direction]] = [
      rows[index + direction],
      rows[index],
    ];
    onChange({ ...content, rows });
  }
  return (
    <>
      {type === "character_network" && (
        <label>
          Središnji lik
          <input
            value={content.text}
            required
            maxLength={150}
            onChange={(event) =>
              onChange({ ...content, text: event.target.value })
            }
            placeholder="Npr. Hlapić"
          />
        </label>
      )}
      {type === "connect_previous" && (
        <label>
          Ranije poglavlje
          <select
            required
            value={content.text}
            onChange={(event) =>
              onChange({ ...content, text: event.target.value })
            }
          >
            <option value="">Odaberite poglavlje</option>
            {earlierChapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                {chapter.number}. {chapter.title}
              </option>
            ))}
          </select>
        </label>
      )}
      {type === "choice" && (
        <label className="quiz-check">
          <input
            type="checkbox"
            checked={content.multiple}
            onChange={(event) =>
              onChange({
                ...content,
                multiple: event.target.checked,
                rows: content.rows.map((row) => ({ ...row, correct: false })),
              })
            }
          />
          Više točnih odgovora
        </label>
      )}
      {(type === "who_said" || type === "fill_blank") && (
        <label>
          {type === "who_said" ? "Citat" : "Rečenica s praznim mjestom"}
          <textarea
            value={content.text}
            onChange={(event) =>
              onChange({ ...content, text: event.target.value })
            }
            placeholder={
              type === "who_said"
                ? "Što je lik rekao?"
                : "Hlapić je bio mali {{b1}}."
            }
            required
            rows={2}
            maxLength={1500}
          />
        </label>
      )}
      <div className="quiz-rows">
        {content.rows.map((row, index) => (
          <fieldset className="quiz-row" key={row.id}>
            <legend>
              {rowLabel} {index + 1}
            </legend>
            <div className="quiz-row-tools">
              {selectable && (
                <label className="quiz-check">
                  <input
                    type={multiple ? "checkbox" : "radio"}
                    name="correct"
                    checked={row.correct}
                    onChange={(event) =>
                      onChange({
                        ...content,
                        rows: content.rows.map((item) => ({
                          ...item,
                          correct:
                            item.id === row.id
                              ? event.target.checked
                              : multiple && item.correct,
                        })),
                      })
                    }
                  />
                  Točan odgovor
                </label>
              )}
              {type === "true_false" && (
                <label>
                  Točan izbor
                  <select
                    value={row.correct ? "true" : "false"}
                    onChange={(event) =>
                      update(row.id, { correct: event.target.value === "true" })
                    }
                  >
                    <option value="true">Točno</option>
                    <option value="false">Netočno</option>
                  </select>
                </label>
              )}
              <div className="quiz-row-buttons">
                {type === "order" && (
                  <>
                    <button
                      type="button"
                      className="quiet-button"
                      aria-label={`Pomakni događaj ${index + 1} gore`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="quiet-button"
                      aria-label={`Pomakni događaj ${index + 1} dolje`}
                      disabled={index === content.rows.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </button>
                  </>
                )}
                {!["true_false", "exam_card"].includes(type) && (
                  <button
                    type="button"
                    className="quiet-button"
                    disabled={content.rows.length <= minimum}
                    aria-label={`Ukloni stavku ${index + 1}`}
                    onClick={() =>
                      onChange({
                        ...content,
                        rows: content.rows.filter((item) => item.id !== row.id),
                      })
                    }
                  >
                    Ukloni
                  </button>
                )}
              </div>
            </div>
            <div
              className={
                ["match_pairs", "character_network"].includes(type)
                  ? "pair-fields"
                  : undefined
              }
            >
              <label>
                {type === "match_pairs" ? "Lijeva strana" : rowLabel}
                <input
                  value={row.text}
                  onChange={(event) =>
                    update(row.id, { text: event.target.value })
                  }
                  required
                  maxLength={500}
                  placeholder={
                    type === "match_pairs" ? "Npr. lik" : "Unesite tekst"
                  }
                />
              </label>
              {["match_pairs", "character_network"].includes(type) && (
                <label>
                  {type === "character_network"
                    ? "Odnos sa središnjim likom"
                    : "Desna strana"}
                  <input
                    value={row.right}
                    onChange={(event) =>
                      update(row.id, { right: event.target.value })
                    }
                    required
                    maxLength={500}
                    placeholder={
                      type === "character_network"
                        ? "Npr. prijatelj"
                        : "Npr. opis lika"
                    }
                  />
                </label>
              )}
            </div>
            <label>
              {type === "exam_card"
                ? "Kriteriji provjere odgovora"
                : "Objašnjenje"}
              <textarea
                value={row.explanation}
                onChange={(event) =>
                  update(row.id, { explanation: event.target.value })
                }
                required
                maxLength={1000}
                rows={2}
                placeholder={
                  type === "true_false"
                    ? "Objasnite zašto je tvrdnja točna ili netočna."
                    : "Objasnite odgovor, vezu ili mjesto događaja u redoslijedu."
                }
              />
            </label>
          </fieldset>
        ))}
      </div>
      {!["true_false", "exam_card"].includes(type) && (
        <button
          type="button"
          className="quiet-button add-quiz-row"
          disabled={content.rows.length >= 12}
          onClick={() =>
            onChange({ ...content, rows: [...content.rows, newRow()] })
          }
        >
          + Dodaj{" "}
          {type === "character_network"
            ? "lik"
            : type === "match_pairs"
              ? "par"
              : type === "true_false"
                ? "tvrdnju"
                : type === "order"
                  ? "događaj"
                  : "odgovor"}
        </button>
      )}
    </>
  );
}
