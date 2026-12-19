import { useEffect, useState, type FormEvent } from "react";
import StudioLayout, {
  type StudioAccount,
} from "../../components/layout/StudioLayout";
import { saveLocalBook, type Book } from "../../features/books/catalog";
import "./new-book.css";

type Props = StudioAccount & { owner: string };

export default function NewBookPage({ owner, ...account }: Props) {
  const [chapterCount, setChapterCount] = useState("1");
  const [titles, setTitles] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const count = Number(chapterCount);
  const validCount = Number.isInteger(count) && count >= 1 && count <= 200;

  useEffect(() => {
    const previous = document.title;
    document.title = "Lektie Studio | Nova lektira";
    return () => {
      document.title = previous;
    };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Navigate after the unsaved-changes listener has been removed.
  useEffect(() => {
    if (saving && !dirty) window.location.assign("/dashboard");
  }, [saving, dirty]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const author = String(data.get("author") || "").trim();
    const chapterTitles = Array.from(
      { length: validCount ? count : 0 },
      (_, index) => (titles[index] || "").trim(),
    );
    if (
      !title ||
      !author ||
      !validCount ||
      chapterTitles.some((value) => !value)
    ) {
      setError(
        "Unesite naslov, autora i naziv svakog poglavlja. Broj poglavlja mora biti između 1 i 200.",
      );
      return;
    }
    const id = crypto.randomUUID();
    const book: Book = {
      id,
      slug: id,
      title,
      author,
      chapters: chapterTitles.map((chapterTitle, index) => ({
        id: `${id}-ch-${index + 1}`,
        number: index + 1,
        title: chapterTitle,
      })),
    };
    try {
      saveLocalBook(owner, book);
    } catch {
      setError(
        "Knjiga nije spremljena. Provjerite dostupnost lokalne pohrane. Postojeći podaci nisu prebrisani.",
      );
      return;
    }
    setDirty(false);
    setSaving(true);
  }

  return (
    <StudioLayout {...account}>
      <main className="studio-main new-book-page">
        <a className="back-to-library" href="/dashboard">
          ← Sve lektire
        </a>
        <div className="new-book-heading">
          <h1>Nova lektira</h1>
          <p>
            Unesite knjigu i njezina poglavlja. Pitanja možete dodati nakon
            spremanja.
          </p>
        </div>
        <form
          className="new-book-form"
          onSubmit={submit}
          onChange={() => setDirty(true)}
        >
          <fieldset disabled={saving}>
            <section aria-labelledby="book-details-title">
              <h2 id="book-details-title">Podaci o knjizi</h2>
              <div className="book-details-grid">
                <label>
                  Naslov knjige
                  <input
                    name="title"
                    placeholder="Unesite naslov knjige"
                    required
                    maxLength={200}
                  />
                </label>
                <label>
                  Autor
                  <input
                    name="author"
                    placeholder="Ime i prezime autora"
                    required
                    maxLength={150}
                  />
                </label>
              </div>
            </section>
            <section className="new-chapters" aria-labelledby="chapters-title">
              <div className="new-chapters-heading">
                <div>
                  <h2 id="chapters-title">Poglavlja</h2>
                  <p>
                    Upišite nazive redoslijedom kojim se pojavljuju u knjizi.
                  </p>
                </div>
                <label>
                  Broj poglavlja
                  <input
                    type="number"
                    min="1"
                    max="200"
                    step="1"
                    required
                    value={chapterCount}
                    onChange={(event) => setChapterCount(event.target.value)}
                    aria-describedby="chapter-count-hint"
                  />
                </label>
              </div>
              <p id="chapter-count-hint" className="chapter-count-hint">
                Od 1 do 200 poglavlja. Spremaju se samo trenutno prikazana
                poglavlja.
              </p>
              {validCount ? (
                <div className="chapter-title-list">
                  {Array.from({ length: count }, (_, index) => (
                    <label key={index}>
                      <span className="chapter-order" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className="chapter-title-field">
                        Naziv {index + 1}. poglavlja
                        <input
                          value={titles[index] || ""}
                          onChange={(event) =>
                            setTitles((previous) => {
                              const next = [...previous];
                              next[index] = event.target.value;
                              return next;
                            })
                          }
                          placeholder={`Naziv ${index + 1}. poglavlja`}
                          required
                          maxLength={200}
                        />
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="form-message" role="status">
                  Unesite cijeli broj od 1 do 200.
                </p>
              )}
            </section>
            {error && (
              <p className="form-message" role="alert">
                {error}
              </p>
            )}
            <div className="new-book-actions">
              <p>Knjiga se sprema lokalno u ovaj preglednik.</p>
              <button className="primary-button" type="submit">
                {saving ? "Spremanje…" : "Spremi knjigu"}
              </button>
            </div>
          </fieldset>
        </form>
      </main>
    </StudioLayout>
  );
}
