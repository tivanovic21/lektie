import {
  questionTypes,
  type QuestionType,
} from "../../../features/books/questionTypes";
import type { EditorContent } from "../../../features/books/questionEditor";

type Props = {
  type: QuestionType;
  content: EditorContent;
  prompt: string;
  chapterNumber: number;
};

export default function QuestionPreview({
  type,
  content,
  prompt,
  chapterNumber,
}: Props) {
  return (
    <aside className="quiz-preview" aria-label="Pregled zadatka">
      <h3>Pregled uživo</h3>
      <p className="preview-help">Prikaz sadržaja za učenika</p>
      <div className="student-preview">
        <div className="preview-progress">
          <span />
        </div>
        <p className="studio-kicker">
          {chapterNumber}. POGLAVLJE ·{" "}
          {questionTypes.find((item) => item.type === type)?.label}
        </p>
        <h4>{prompt || "Ovdje će se prikazati vaše pitanje."}</h4>
        {type === "who_said" && (
          <blockquote>{content.text || "Citat iz knjige…"}</blockquote>
        )}
        {type === "fill_blank" && (
          <p className="preview-sentence">
            {content.text.replace("{{b1}}", "________") ||
              "Rečenica s praznim mjestom…"}
          </p>
        )}
        {type === "character_network" ? (
          <div className="character-network-preview">
            <strong className="network-center">
              {content.text || "Središnji lik"}
            </strong>
            {content.rows.map((row) => (
              <div key={row.id} className="network-branch">
                <span aria-hidden="true">↳</span>
                <span className="preview-option">
                  {row.text || "Povezani lik"}
                  <small>Opiši odnos</small>
                </span>
              </div>
            ))}
          </div>
        ) : type === "exam_card" ? (
          <div className="exam-answer-preview">
            Ovdje učenik oblikuje vlastiti odgovor…
          </div>
        ) : type === "match_pairs" ? (
          <div className="preview-pairs">
            <div>
              {content.rows.map((row, index) => (
                <div key={row.id} className="preview-option">
                  {row.text || `Pojam ${index + 1}`}
                </div>
              ))}
            </div>
            <div>
              {[...content.rows].reverse().map((row, index) => (
                <div key={row.id} className="preview-option">
                  {row.right || `Par ${index + 1}`}
                </div>
              ))}
            </div>
          </div>
        ) : (
          (type === "order" ? [...content.rows].reverse() : content.rows).map(
            (row, index) => (
              <div className="preview-option" key={row.id}>
                <span>
                  {type === "order" ? "↕ " : ""}
                  {row.text ||
                    `${type === "true_false" ? "Tvrdnja" : "Odgovor"} ${index + 1}`}
                </span>
                {type === "true_false" && (
                  <div className="preview-boolean">
                    <span>Točno</span>
                    <span>Netočno</span>
                  </div>
                )}
              </div>
            ),
          )
        )}
        <p className="preview-footnote">
          {type === "exam_card"
            ? "Obrazloži odgovor primjerom iz knjige."
            : type === "character_network"
              ? "Objasni odnose među likovima."
              : type === "choice" && content.multiple
                ? "Odaberi sve točne odgovore."
                : type === "match_pairs"
                  ? "Poveži pojmove koji pripadaju zajedno."
                  : type === "order"
                    ? "Poredaj događaje redoslijedom iz knjige."
                    : "Razmisli i odaberi odgovor."}
        </p>
      </div>
      <p className="preview-help">
        Ovo je pregled sadržaja, a ne kviz za rješavanje. Odgovori učenika
        i rezultati ovdje se ne spremaju.
      </p>
    </aside>
  );
}
