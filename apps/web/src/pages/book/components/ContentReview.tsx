import { useEffect, useRef, useState } from "react";
import type { Book } from "../../../features/books/catalog";
import type { QuestionDraft } from "../../../features/books/questionTypes";
import { reviewBook } from "../../../features/books/review";

type Props = {
  book: Book;
  questions: QuestionDraft[];
  approvedAt: string | null;
  finalQuestions: QuestionDraft[];
  onApprove: () => string | null;
  onRevoke: () => string | null;
  onClose: () => void;
  onEdit: (question: QuestionDraft) => void;
};

export default function ContentReview({
  book,
  questions,
  onClose,
  onEdit,
  approvedAt,
  finalQuestions,
  onApprove,
  onRevoke,
}: Props) {
  const [checks, setChecks] = useState([false, false, false]);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const issues = reviewBook(book, questions);
  const errors = issues.filter((issue) => issue.level === "error");
  const notes = issues.filter((issue) => issue.level === "note");
  const emptyChapters = book.chapters.filter(
    (chapter) =>
      !questions.some(
        (question) => !question.finalOnly && question.chapterId === chapter.id,
      ),
  );
  const uncoveredChapters = book.chapters.filter(
    (chapter) =>
      !finalQuestions.some((question) => question.chapterId === chapter.id),
  );
  const ready =
    !errors.length &&
    !emptyChapters.length &&
    finalQuestions.length > 0 &&
    !uncoveredChapters.length;
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="content-review"
      aria-labelledby="review-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="editor-heading">
        <div>
          <p className="studio-kicker">LOKALNA PROVJERA</p>
          <h2 id="review-title">Provjera sadržaja</h2>
        </div>
        <button
          className="quiet-button"
          onClick={onClose}
          aria-label="Zatvori provjeru"
        >
          ✕
        </button>
      </header>
      <p>{book.title}</p>
      <p
        className={errors.length ? "form-message" : "review-success"}
        role="status"
      >
        {errors.length
          ? `Pronađene pogreške: ${errors.length}`
          : "Nema tehničkih pogrešaka u spremljenim zadacima."}
      </p>
      {[
        { title: "Potrebni ispravci", items: errors },
        { title: "Napomene za profesora", items: notes },
      ].map(
        (group) =>
          group.items.length > 0 && (
            <section key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map((issue, index) => (
                  <li key={index}>
                    <span>{issue.message}</span>
                    {issue.questionId && (
                      <button
                        className="quiet-button"
                        onClick={() => {
                          const question = questions.find(
                            (item) => item.id === issue.questionId,
                          );
                          if (question) onEdit(question);
                        }}
                      >
                        Uredi zadatak
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      <section className="manual-review">
        <h3>Odobrenje profesora</h3>
        <p>
          Provjera polja ne može utvrditi točnost sadržaja, spojlere u tekstu ni
          autorska prava. Prije odobrenja pregledajte sva pitanja i objašnjenja.
        </p>
        {emptyChapters.length > 0 && (
          <p>
            Dodajte barem jedan zadatak za kviz svakog poglavlja. Nedostaje:{" "}
            {emptyChapters.map((chapter) => chapter.number).join(", ")}.
          </p>
        )}
        {!finalQuestions.length && <p>Odaberite zadatke za završni kviz.</p>}
        {finalQuestions.length > 0 && uncoveredChapters.length > 0 && (
          <p>
            Završni kviz još ne obuhvaća poglavlja:{" "}
            {uncoveredChapters.map((chapter) => chapter.number).join(", ")}.
          </p>
        )}
        {approvedAt ? (
          <>
            <p className="review-success">
              Odobreno lokalno {new Date(approvedAt).toLocaleString("hr-HR")}.
              Sadržaj je pripremljen za objavu, ali nije objavljen učenicima.
            </p>
            <button
              className="quiet-button"
              onClick={() => setError(onRevoke() || "")}
            >
              Vrati u nacrt
            </button>
          </>
        ) : (
          <>
            {[
              "Provjerio/la sam točnost odgovora i objašnjenja.",
              "Pitanja poglavlja ne otkrivaju buduće događaje.",
              "Provjerio/la sam prava korištenja sadržaja i citata.",
            ].map((label, index) => (
              <label className="review-check" key={label}>
                <input
                  type="checkbox"
                  checked={checks[index]}
                  onChange={(event) =>
                    setChecks(
                      checks.map((value, position) =>
                        position === index ? event.target.checked : value,
                      ),
                    )
                  }
                />
                {label}
              </label>
            ))}
            <button
              className="primary-button"
              disabled={!ready || !checks.every(Boolean)}
              onClick={() => setError(onApprove() || "")}
            >
              Odobri lokalno
            </button>
          </>
        )}
        <p>
          Odobrenje vrijedi za ovu verziju. Izmjena zadataka ili završnog kviza
          zahtijeva novo odobrenje. Objava učenicima bit će dostupna nakon
          povezivanja s poslužiteljem.
        </p>
        {error && (
          <p className="form-message" role="alert">
            {error}
          </p>
        )}
      </section>
      <button className="primary-button" onClick={onClose}>
        Natrag na zadatke
      </button>
    </dialog>
  );
}
