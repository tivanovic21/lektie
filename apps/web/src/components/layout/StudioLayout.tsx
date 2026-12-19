import { type ReactNode } from "react";
import Sidebar from "../../pages/dashboard/components/Sidebar";
import "../../pages/dashboard/dashboard.css";
import "../../pages/dashboard/components/sidebar.css";

export type StudioAccount = {
  name: string;
  preview: boolean;
  busy: boolean;
  onLogout: () => void;
};

export default function StudioLayout({
  name,
  preview,
  busy,
  onLogout,
  children,
}: StudioAccount & { children: ReactNode }) {
  return (
    <div className="studio-shell">
      <header className="studio-header">
        <Sidebar onNewBook={() => window.location.assign("/books/new")} />
        <p className="studio-location">
          <span className="studio-location-prefix">Lektie Studio / </span>
          <span>Knjižnica</span>
        </p>
        <div className="studio-account">
          <span className="account-avatar" aria-hidden="true">
            {name.trim().charAt(0).toUpperCase() || "P"}
          </span>
          <span className="account-name">{name}</span>
          {preview ? (
            <a className="quiet-button" href="/">
              Na prijavu
            </a>
          ) : (
            <button className="quiet-button" disabled={busy} onClick={onLogout}>
              {busy ? "Odjava…" : "Odjavi se"}
            </button>
          )}
        </div>
      </header>
      {children}
      <footer className="studio-footer">
        Lektie Studio <span>Pročitaj. Zapamti. Položi.</span>
      </footer>
    </div>
  );
}
