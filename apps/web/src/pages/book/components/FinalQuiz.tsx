import type { Book } from "../../../features/books/catalog";
import type { QuestionDraft } from "../../../features/books/questionTypes";
import { finalQuestions } from "../../../features/books/workflow";

type Props = {
  book: Book;
  questions: QuestionDraft[];
  selected: string[];
  disabled: boolean;
  onChange: (ids: string[]) => void;
  onEdit: (question: QuestionDraft) => void;
  onPreview: (questions: QuestionDraft[]) => void;
};

export default function FinalQuiz({
  book,
  questions,
  selected,
  disabled,
  onChange,
  onEdit,
  onPreview,
}: Props) {
  const chosen = finalQuestions(questions, selected);
  return (
    <section className="chapter-content" aria-labelledby="final-title">
      <div className="chapter-heading">
        <div>
          <p className="studio-kicker">CIJELA KNJIGA</p>
          <h2 id="final-title">Završni kviz</h2>
        </div>
        <button
          className="quiet-button"
          disabled={!chosen.length}
          onClick={() => onPreview(chosen)}
        >
          Pregled kviza ({chosen.length})
        </button>
      </div>
      <p className="section-help">
        Odaberite zadatke iz poglavlja. Zadaci označeni „Samo za završni kviz”
        uključuju se automatski.
      </p>
      {!questions.length && (
        <div className="chapter-empty">
          <h3>Najprije pripremite zadatke</h3>
          <p>
            Otvorite poglavlje i dodajte pitanje. U uređivaču možete označiti da
            je namijenjeno samo završnom kvizu.
          </p>
        </div>
      )}
      {book.chapters.map((chapter) => {
        const items = questions.filter(
          (question) => question.chapterId === chapter.id,
        );
        if (!items.length) return null;
        return (
          <section key={chapter.id} className="final-chapter">
            <h3>
              {chapter.number}. {chapter.title}
            </h3>
            <ul className="question-list">
              {items.map((question) => (
                <li key={question.id}>
                  <label className="final-question-choice">
                    <input
                      type="checkbox"
                      checked={
                        !!question.finalOnly || selected.includes(question.id)
                      }
                      disabled={disabled || question.finalOnly}
                      onChange={(event) =>
                        onChange(
                          event.target.checked
                            ? [...selected, question.id]
                            : selected.filter((id) => id !== question.id),
                        )
                      }
                    />
                    <span>
                      {question.prompt}
                      {question.finalOnly && (
                        <small>Samo za završni kviz</small>
                      )}
                    </span>
                  </label>
                  <button
                    className="quiet-button"
                    onClick={() => onEdit(question)}
                    aria-label={`Uredi: ${question.prompt}`}
                  >
                    Uredi
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
