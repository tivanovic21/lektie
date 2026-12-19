import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Chapter } from "../../../features/books/catalog";
import {
  questionTypes,
  type QuestionDraft,
  type QuestionType,
} from "../../../features/books/questionTypes";
import {
  contentFromQuestion,
  emptyContent,
  toQuestionBody,
  validateContent,
  type EditorContent,
} from "../../../features/books/questionEditor";
import QuestionFields from "./QuestionFields";
import QuestionPreview from "./QuestionPreview";
import "./question-editor.css";

type Props = {
  chapter: Chapter;
  chapters: Chapter[];
  question?: QuestionDraft;
  onSave: (question: QuestionDraft) => string | null;
  onClose: () => void;
};

export default function QuestionEditor({
  chapter,
  chapters,
  question,
  onSave,
  onClose,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState<QuestionType>(question?.type || "choice");
  const [contents, setContents] = useState<
    Partial<Record<QuestionType, EditorContent>>
  >(() => ({
    [question?.type || "choice"]: question
      ? contentFromQuestion(question)
      : emptyContent("choice"),
  }));
  const [prompt, setPrompt] = useState(question?.prompt || "");
  const [explanation, setExplanation] = useState(question?.explanation || "");
  const [quote, setQuote] = useState(
    question?.refs.find((ref) => ref.chapterId === chapter.id)?.quote || "",
  );
  const [finalOnly, setFinalOnly] = useState(question?.finalOnly ?? false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const content = contents[type]!;
  const earlierChapters = chapters.filter(
    (item) => item.number < chapter.number,
  );

  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function close() {
    if (!dirty || window.confirm("Odbaciti nespremljene promjene?")) onClose();
  }
  function switchType(next: QuestionType) {
    setContents((previous) => ({
      ...previous,
      [next]: previous[next] || emptyContent(next),
    }));
    setType(next);
    setDirty(true);
    setError("");
  }
  function updateContent(next: EditorContent) {
    setContents((previous) => ({ ...previous, [type]: next }));
    setDirty(true);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateContent(type, content);
    if (!prompt.trim() || !explanation.trim() || invalid) {
      setError(invalid || "Unesite pitanje i njegovo objašnjenje.");
      return;
    }
    const earlierChapter =
      type === "connect_previous"
        ? earlierChapters.find((item) => item.id === content.text)
        : undefined;
    if (type === "connect_previous" && !earlierChapter) {
      setError("Odaberite poglavlje prije trenutačnog.");
      return;
    }
    const result = onSave({
      ...toQuestionBody(type, content),
      id: question?.id || crypto.randomUUID(),
      chapterId: chapter.id,
      finalOnly,
      prompt: prompt.trim(),
      explanation: explanation.trim(),
      refs: [
        ...(earlierChapter
          ? [
              {
                chapterId: earlierChapter.id,
                chapterNumber: earlierChapter.number,
                quote: null,
              },
            ]
          : []),
        {
          chapterId: chapter.id,
          chapterNumber: chapter.number,
          quote: quote.trim() || null,
        },
      ],
    });
    if (result) setError(result);
  }

  return (
    <dialog
      ref={dialog}
      className="question-editor quiz-editor"
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header className="editor-heading">
        <div>
          <p className="studio-kicker">
            {chapter.number}. POGLAVLJE · {chapter.title}
          </p>
          <h2 id="editor-title">
            {question ? "Uredi zadatak" : "Novi zadatak"}
          </h2>
        </div>
        <button
          className="quiet-button"
          onClick={close}
          aria-label="Zatvori uređivanje"
        >
          ✕
        </button>
      </header>
      <form onSubmit={submit} onChange={() => setDirty(true)}>
        <div className="quiz-editor-grid">
          <section
            className="quiz-edit-content"
            aria-label="Uređivanje zadatka"
          >
            <fieldset className="question-type-picker">
              <legend>Vrsta zadatka</legend>
              <div>
                {questionTypes.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    disabled={
                      item.type === "connect_previous" &&
                      !earlierChapters.length
                    }
                    title={
                      item.type === "connect_previous" &&
                      !earlierChapters.length
                        ? "Dostupno od drugog poglavlja"
                        : undefined
                    }
                    aria-pressed={type === item.type}
                    className={type === item.type ? "selected" : ""}
                    onClick={() => switchType(item.type)}
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="type-hint">
              {questionTypes.find((item) => item.type === type)?.hint}
            </p>
            <label>
              Pitanje / uputa
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Što učenik treba napraviti?"
                required
                maxLength={1000}
                rows={2}
              />
            </label>
            <label className="scope-choice">
              <input
                type="checkbox"
                checked={finalOnly}
                onChange={(event) => setFinalOnly(event.target.checked)}
              />
              Samo za završni kviz
            </label>
            <p className="type-hint">
              Takav zadatak neće biti u kratkom kvizu poglavlja.
            </p>
            <QuestionFields
              type={type}
              earlierChapters={earlierChapters}
              content={content}
              onChange={updateContent}
            />
            <label className="general-explanation">
              Objašnjenje zadatka
              <textarea
                value={explanation}
                onChange={(event) => setExplanation(event.target.value)}
                required
                maxLength={1500}
                rows={2}
                placeholder="Što učenik treba razumjeti nakon zadatka?"
              />
            </label>
            <div className="question-reference">
              <strong>Poveznica na knjigu: {chapter.number}. poglavlje</strong>
              <p>{chapter.title}</p>
            </div>
            <label>
              Ulomak iz poglavlja (neobavezno)
              <textarea
                value={quote}
                onChange={(event) => setQuote(event.target.value)}
                maxLength={2000}
                rows={2}
              />
            </label>
          </section>
          <QuestionPreview
            type={type}
            content={content}
            prompt={prompt}
            chapterNumber={chapter.number}
          />
        </div>
        <footer className="quiz-editor-footer">
          {error && (
            <p className="form-message" role="alert">
              {error}
            </p>
          )}
          <p>Lokalni nacrt · nije objavljeno učenicima</p>
          <div className="editor-actions">
            <button type="button" className="quiet-button" onClick={close}>
              Odustani
            </button>
            <button type="submit" className="primary-button">
              Spremi zadatak
            </button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
