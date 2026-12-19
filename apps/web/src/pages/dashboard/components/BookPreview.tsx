import type { Book } from "../../../features/books/catalog";

export default function BookPreview({ book }: { book: Book }) {
  return (
    <article className="book-row">
      <div className="book-cover" aria-hidden="true">
        <span>{book.author}</span>
        <strong>{book.title}</strong>
        <svg
          viewBox="0 0 64 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M32 40V10C23 4 12 4 4 7v29c10-3 19-1 28 4Zm0 0V10c9-6 20-6 28-3v29c-10-3-19-1-28 4Z" />
          <path d="M11 14c5-1 10 0 15 2m-15 6c5-1 10 0 15 2m12-8c5-2 10-3 15-2m-15 10c5-2 10-3 15-2" />
        </svg>
        <span>LEKTIE</span>
      </div>
      <div className="book-info">
        <span className="book-category">
          {book.id === "book-hlapic" ? "PRIMJER LEKTIRE" : "LOKALNI NACRT"}
        </span>
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        <a className="book-link" href={`/books/${book.slug}`}>
          Otvori lektiru <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
