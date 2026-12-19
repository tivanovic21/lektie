import { useEffect, useState } from "react";
import StudioLayout, {
  type StudioAccount,
} from "../../components/layout/StudioLayout";
import type { Book } from "../../features/books/catalog";
import {
  draftStorageKey,
  readDrafts,
  type QuestionDraft,
} from "../../features/books/drafts";
import { questionLabel } from "../../features/books/questionTypes";
import {
  contentSnapshot,
  finalQuestions,
  readWorkflow,
  workflowKey,
  type Workflow,
} from "../../features/books/workflow";
import FinalQuiz from "./components/FinalQuiz";
import QuizPreview from "./components/QuizPreview";
import ContentReview from "./components/ContentReview";
import QuestionEditor from "./components/QuestionEditor";
import "./book.css";

type Props = StudioAccount & { book: Book; owner: string; message: string };

export default function BookPage({ book, owner, message, ...account }: Props) {
  const key = draftStorageKey(owner, book.id);
  const workflowStorageKey = workflowKey(owner, book.id);
  const [initialWorkflow] = useState(() => {
    try {
      return { value: readWorkflow(workflowStorageKey), error: "" };
    } catch {
      return {
        value: { finalIds: [], approval: null } as Workflow,
        error:
          "Lokalnu provjeru nije moguće učitati. Promjene su zaustavljene radi zaštite spremljenih podataka.",
      };
    }
  });
  const [workflow, setWorkflow] = useState(initialWorkflow.value);
  const [view, setView] = useState<"chapters" | "final">("chapters");
  const [preview, setPreview] = useState<QuestionDraft[] | null>(null);
  const [chapterId, setChapterId] = useState(book.chapters[0].id);
  const [initialDrafts] = useState(() => {
    try {
      return { questions: readDrafts(key), error: "" };
    } catch {
      return {
        questions: [],
        error:
          "Lokalne nacrte nije moguće učitati. Spremanje je zaustavljeno kako se postojeći podaci ne bi prebrisali.",
      };
    }
  });
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    initialDrafts.questions,
  );
  const storageError = initialDrafts.error || initialWorkflow.error;
  const [status, setStatus] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [editor, setEditor] = useState<{ question?: QuestionDraft } | null>(
    null,
  );
  const chapter = book.chapters.find((item) => item.id === chapterId)!;
  const chapterQuestions = questions.filter(
    (question) => question.chapterId === chapterId,
  );

  const snapshot = contentSnapshot(book, questions, workflow.finalIds);
  const approved = workflow.approval?.snapshot === snapshot;

  function saveWorkflow(next: Workflow) {
    if (storageError) return storageError;
    try {
      localStorage.setItem(workflowStorageKey, JSON.stringify(next));
    } catch {
      return "Spremanje nije uspjelo. Provjerite lokalnu pohranu preglednika.";
    }
    setWorkflow(next);
    return null;
  }
  function editQuestion(question: QuestionDraft) {
    setChapterId(question.chapterId);
    setReviewOpen(false);
    setEditor({ question });
  }

  useEffect(() => {
    const oldTitle = document.title;
    document.title = `Lektie Studio | ${book.title}`;
    return () => {
      document.title = oldTitle;
    };
  }, [book.title, key]);

  function saveQuestion(question: QuestionDraft) {
    if (storageError) return storageError;
    const next = questions.some((item) => item.id === question.id)
      ? questions.map((item) => (item.id === question.id ? question : item))
      : [...questions, question];
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      return "Spremanje nije uspjelo. Provjerite dopušta li preglednik lokalnu pohranu i pokušajte ponovno.";
    }
    setQuestions(next);
    setEditor(null);
    setStatus(
      "Pitanje je spremljeno lokalno. Nakon izmjene sadržaj treba ponovno odobriti.",
    );
    return null;
  }

  return (
    <StudioLayout {...account}>
      <main className="studio-main book-workspace">
        <a className="back-to-library" href="/dashboard">
          ← Sve lektire
        </a>
        <div className="book-page-heading">
          <h1>{book.title}</h1>
          <p>{book.author}</p>
          <button
            type="button"
            className="quiet-button review-trigger"
            disabled={!!storageError}
            onClick={() => setReviewOpen(true)}
          >
            ✓ Provjeri sadržaj
          </button>
        </div>
        <p className="draft-notice">
          Lokalni nacrti · pitanja se spremaju samo u ovaj preglednik, nisu
          objavljena učenicima.{" "}
          {book.id === "book-hlapic" && "Poglavlja su primjeri iz projekta."}
        </p>
        {(message || storageError) && (
          <p className="form-message" role="alert">
            {message || storageError}
          </p>
        )}
        <div className="workspace-tabs" aria-label="Sadržaj knjige">
          <button
            className={view === "chapters" ? "selected" : ""}
            aria-pressed={view === "chapters"}
            onClick={() => setView("chapters")}
          >
            Kvizovi poglavlja
          </button>
          <button
            className={view === "final" ? "selected" : ""}
            aria-pressed={view === "final"}
            onClick={() => setView("final")}
          >
            Završni kviz
          </button>
          <span
            className={approved ? "approval-badge approved" : "approval-badge"}
          >
            {approved ? "Odobreno lokalno" : "Nacrt · čeka odobrenje"}
          </span>
        </div>
        {view === "final" ? (
          <FinalQuiz
            book={book}
            questions={questions}
            selected={workflow.finalIds}
            disabled={!!storageError}
            onEdit={editQuestion}
            onPreview={setPreview}
            onChange={(finalIds) => {
              const error = saveWorkflow({ finalIds, approval: null });
              setStatus(
                error || "Odabir za završni kviz je spremljen lokalno.",
              );
            }}
          />
        ) : (
          <div className="chapter-workspace">
            <nav className="chapter-navigation" aria-label="Poglavlja knjige">
              <h2>Poglavlja</h2>
              {book.chapters.map((item) => (
                <button
                  key={item.id}
                  className={`chapter-button ${item.id === chapterId ? "selected" : ""}`}
                  aria-current={item.id === chapterId ? "true" : undefined}
                  onClick={() => {
                    setChapterId(item.id);
                    setStatus("");
                  }}
                >
                  <span className="chapter-number">{item.number}</span>
                  <span>
                    {item.title}
                    <small>
                      Pitanja:
                      {
                        questions.filter(
                          (question) => question.chapterId === item.id,
                        ).length
                      }
                    </small>
                  </span>
                </button>
              ))}
            </nav>
            <section
              className="chapter-content"
              aria-labelledby="chapter-title"
            >
              <div className="chapter-heading">
                <div>
                  <p className="studio-kicker">{chapter.number}. POGLAVLJE</p>
                  <h2 id="chapter-title">{chapter.title}</h2>
                </div>
                <button
                  className="primary-button"
                  disabled={!!storageError}
                  onClick={() => setEditor({})}
                >
                  + Novi zadatak
                </button>
              </div>
              <button
                className="quiet-button chapter-preview-trigger"
                disabled={
                  !chapterQuestions.some((question) => !question.finalOnly)
                }
                onClick={() =>
                  setPreview(
                    chapterQuestions.filter((question) => !question.finalOnly),
                  )
                }
              >
                Pregled kviza poglavlja
              </button>
              <p className="workspace-status" role="status">
                {status}
              </p>
              {chapterQuestions.length ? (
                <ol className="question-list">
                  {chapterQuestions.map((question, index) => (
                    <li key={question.id}>
                      <span className="question-number">{index + 1}</span>
                      <div>
                        <h3>{question.prompt}</h3>
                        <p>
                          {questionLabel(question)}
                          {question.finalOnly && " · Samo za završni kviz"}
                        </p>
                      </div>
                      <button
                        className="quiet-button"
                        aria-label={`Uredi pitanje ${index + 1}`}
                        onClick={() => setEditor({ question })}
                      >
                        Uredi
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="chapter-empty">
                  <span aria-hidden="true">✎</span>
                  <h3>Prvi zadatak za ovo poglavlje</h3>
                  <p>
                    Odaberite vrstu zadatka i pripremite odgovore s
                    objašnjenjima.
                  </p>
                </div>
              )}
            </section>
          </div>
        )}
        {view === "final" && (
          <p className="workspace-status" role="status">
            {status}
          </p>
        )}
      </main>
      {reviewOpen && (
        <ContentReview
          book={book}
          questions={questions}
          onClose={() => setReviewOpen(false)}
          onEdit={editQuestion}
          approvedAt={approved ? workflow.approval!.date : null}
          finalQuestions={finalQuestions(questions, workflow.finalIds)}
          onApprove={() =>
            saveWorkflow({
              ...workflow,
              approval: { snapshot, date: new Date().toISOString() },
            })
          }
          onRevoke={() => saveWorkflow({ ...workflow, approval: null })}
        />
      )}
      {preview && (
        <QuizPreview
          book={book}
          questions={preview}
          onClose={() => setPreview(null)}
        />
      )}
      {editor && (
        <QuestionEditor
          chapter={chapter}
          chapters={book.chapters}
          question={editor.question}
          onSave={saveQuestion}
          onClose={() => setEditor(null)}
        />
      )}
    </StudioLayout>
  );
}
