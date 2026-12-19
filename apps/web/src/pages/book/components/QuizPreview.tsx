import { useEffect, useRef, useState } from "react";
import { contentFromQuestion } from "../../../features/books/questionEditor";
import type { Book } from "../../../features/books/catalog";
import type { QuestionDraft } from "../../../features/books/questionTypes";
import QuestionPreview from "./QuestionPreview";
import "./question-editor.css";

export default function QuizPreview({
  book,
  questions,
  onClose,
}: {
  book: Book;
  questions: QuestionDraft[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(false);
  const question = questions[index];
  const content = contentFromQuestion(question);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  function move(next: number) {
    setIndex(next);
    setAnswers(false);
  }
  return (
    <dialog
      ref={dialog}
      className="content-review quiz-walkthrough"
      aria-labelledby="quiz-preview-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="editor-heading">
        <div>
          <p className="studio-kicker">PREGLED ZA PROFESORA</p>
          <h2 id="quiz-preview-title">
            Zadatak {index + 1} od {questions.length}
          </h2>
        </div>
        <button
          className="quiet-button"
          onClick={onClose}
          aria-label="Zatvori pregled kviza"
        >
          ✕
        </button>
      </header>
      <QuestionPreview
        type={question.type}
        content={content}
        prompt={question.prompt}
        chapterNumber={
          book.chapters.find((chapter) => chapter.id === question.chapterId)!
            .number
        }
      />
      <button
        className="quiet-button"
        aria-expanded={answers}
        onClick={() => setAnswers(!answers)}
      >
        {answers ? "Sakrij rješenja" : "Prikaži rješenja i objašnjenja"}
      </button>
      {answers && (
        <section className="quiz-solutions" aria-label="Rješenja i objašnjenja">
          <h3>Rješenja i objašnjenja</h3>
          <ol>
            {content.rows.map((row, position) => (
              <li key={row.id}>
                <div>
                  <strong>
                    {question.type === "true_false"
                      ? `${row.text} — ${row.correct ? "Točno" : "Netočno"}`
                      : question.type === "match_pairs" ||
                          question.type === "character_network"
                        ? `${row.text} → ${row.right}`
                        : question.type === "exam_card"
                          ? `Primjer odgovora: ${row.text}`
                          : question.type === "order"
                            ? `${position + 1}. ${row.text}`
                            : `${row.text} — ${row.correct ? "Točno" : "Netočno"}`}
                  </strong>
                  <p>{row.explanation}</p>
                </div>
              </li>
            ))}
          </ol>
          <p>{question.explanation}</p>
          <h3>Natrag u knjigu</h3>
          {question.refs.map((ref) => (
            <div key={ref.chapterId}>
              <p>
                {ref.chapterNumber}. poglavlje ·{" "}
                {
                  book.chapters.find((chapter) => chapter.id === ref.chapterId)
                    ?.title
                }
              </p>
              {ref.quote && <blockquote>{ref.quote}</blockquote>}
            </div>
          ))}
        </section>
      )}
      <footer className="preview-navigation">
        <button
          className="quiet-button"
          disabled={index === 0}
          onClick={() => move(index - 1)}
        >
          ← Prethodni
        </button>
        <button
          className="primary-button"
          onClick={() =>
            index === questions.length - 1 ? onClose() : move(index + 1)
          }
        >
          {index === questions.length - 1 ? "Završi pregled" : "Sljedeći →"}
        </button>
      </footer>
    </dialog>
  );
}
