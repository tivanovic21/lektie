import { useEffect, useRef } from "react";
import Brand from "../../../components/Brand";

type Props = {
  onNewBook: () => void;
};

function SidebarNavigation({
  onNewBook,
  onNavigate,
}: Props & { onNavigate?: () => void }) {
  const addingBook = window.location.pathname === "/books/new";
  return (
    <nav className="sidebar-nav" aria-label="Glavni izbornik">
      <p className="sidebar-label">RADNI PROSTOR</p>
      <a
        href="/dashboard"
        aria-current={addingBook ? undefined : "page"}
        className={`sidebar-link ${addingBook ? "" : "active"}`}
        onClick={onNavigate}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="M3 5h7v15H3zM14 5h7v15h-7zM6 9h1m10 0h1M6 16h1m10 0h1" />
        </svg>
        Knjižnica
      </a>
      <button
        className={`sidebar-link ${addingBook ? "active" : ""}`}
        aria-current={addingBook ? "page" : undefined}
        onClick={onNewBook}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Nova lektira
      </button>
    </nav>
  );
}

export default function Sidebar({ onNewBook }: Props) {
  const mobileDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeOnDesktop = () => {
      if (desktop.matches) mobileDialog.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function openNewBook() {
    mobileDialog.current?.close();
    onNewBook();
  }

  return (
    <>
      <aside className="studio-sidebar" aria-label="Bočna navigacija">
        <Brand />
        <SidebarNavigation onNewBook={onNewBook} />
        <p className="sidebar-footer">Pročitaj. Zapamti. Položi.</p>
      </aside>
      <button
        className="quiet-button sidebar-toggle"
        aria-label="Otvori izbornik"
        aria-haspopup="dialog"
        aria-controls="mobile-sidebar"
        onClick={() => mobileDialog.current?.showModal()}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <dialog
        ref={mobileDialog}
        id="mobile-sidebar"
        className="mobile-sidebar"
        aria-label="Glavni izbornik"
        onClick={(event) => {
          if (event.target === event.currentTarget)
            mobileDialog.current?.close();
        }}
      >
        <div className="mobile-sidebar-content">
          <div className="sidebar-mobile-heading">
            <Brand />
            <button
              className="quiet-button"
              aria-label="Zatvori izbornik"
              onClick={() => mobileDialog.current?.close()}
            >
              ✕
            </button>
          </div>
          <SidebarNavigation
            onNewBook={openNewBook}
            onNavigate={() => mobileDialog.current?.close()}
          />
          <p className="sidebar-footer">Pročitaj. Zapamti. Položi.</p>
        </div>
      </dialog>
    </>
  );
}
