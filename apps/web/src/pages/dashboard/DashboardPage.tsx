import { useEffect } from "react";
import StudioLayout from "../../components/layout/StudioLayout";
import BookPreview from "./components/BookPreview";
import type { Book } from "../../features/books/catalog";
import "./dashboard.css";
import "./components/sidebar.css";

type Props = {
  books: Book[];
  catalogError: string;
  name: string;
  preview: boolean;
  busy: boolean;
  message: string;
  onLogout: () => void;
};

export default function DashboardPage({
  books,
  catalogError,
  name,
  preview,
  busy,
  message,
  onLogout,
}: Props) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Lektie Studio | Lektire";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <StudioLayout name={name} preview={preview} busy={busy} onLogout={onLogout}>
      <main className="studio-main">
        <div className="studio-heading">
          <div>
            <p className="studio-kicker">VAŠ RADNI PROSTOR</p>
            <h1>Lektire</h1>
            <p className="studio-description">
              Knjige i zadaci za vaše učenike, na jednom mjestu.
            </p>
          </div>
          <a className="primary-button new-book" href="/books/new">
            <span aria-hidden="true">+</span> Nova lektira
          </a>
        </div>

        {(message || catalogError) && (
          <p className="form-message" role="alert">
            {message || catalogError}
          </p>
        )}

        <section className="library-panel" aria-labelledby="library-title">
          <div className="library-heading">
            <h2 id="library-title">Vaša knjižnica</h2>
            <span className="preview-badge">Lokalna knjižnica</span>
          </div>
          {books.length ? (
            books.map((book) => <BookPreview key={book.id} book={book} />)
          ) : (
            <div className="library-empty">
              <span className="empty-book" aria-hidden="true">
                📖
              </span>
              <h3>Dodajte svoju prvu lektiru</h3>
              <p>Unesite knjigu i poglavlja, a zatim pripremite pitanja.</p>
            </div>
          )}
          <div className="library-note">
            <span aria-hidden="true">ⓘ</span>
            <p>Knjige i pitanja spremaju se lokalno u ovom pregledniku.</p>
          </div>
        </section>
        <p className="studio-bottom-note">
          Odaberite lektiru za rad na njezinim poglavljima i zadacima.
        </p>
      </main>
    </StudioLayout>
  );
}
