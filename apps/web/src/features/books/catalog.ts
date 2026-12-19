// Development content follows apps/mobile/src/mocks/hlapic.ts.
// These chapter titles are placeholders until the content API is connected.
export const books = [
  {
    id: "book-hlapic",
    slug: "hlapic",
    title: "Čudnovate zgode šegrta Hlapića",
    author: "Ivana Brlić-Mažuranić",
    chapters: [
      { id: "ch-1", number: 1, title: "Kod majstora Mrkonje" },
      { id: "ch-2", number: 2, title: "Prvi dan putovanja" },
    ],
  },
];

export type Book = (typeof books)[number];
export type Chapter = Book["chapters"][number];

function catalogKey(owner: string) {
  return `lektie:books:v1:${encodeURIComponent(owner)}`;
}

export function readLocalBooks(owner: string): Book[] {
  const stored = localStorage.getItem(catalogKey(owner));
  if (!stored) return [];
  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isBook)) {
    throw new Error(
      "Spremljenu knjižnicu nije moguće učitati. Podaci nisu promijenjeni.",
    );
  }
  return parsed;
}

function isBook(value: unknown): value is Book {
  if (!value || typeof value !== "object") return false;
  const book = value as Book;
  return (
    typeof book.id === "string" &&
    typeof book.slug === "string" &&
    typeof book.title === "string" &&
    typeof book.author === "string" &&
    Array.isArray(book.chapters) &&
    book.chapters.length > 0 &&
    book.chapters.every(
      (chapter) =>
        chapter &&
        typeof chapter.id === "string" &&
        typeof chapter.title === "string" &&
        Number.isInteger(chapter.number),
    )
  );
}

export function saveLocalBook(owner: string, book: Book) {
  // Read before writing so an unreadable catalog is never silently overwritten.
  const existing = readLocalBooks(owner);
  localStorage.setItem(catalogKey(owner), JSON.stringify([...existing, book]));
}
