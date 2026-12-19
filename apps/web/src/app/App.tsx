import { useEffect } from "react";
import { useAuth } from "../features/auth/useAuth";
import AuthPage from "../pages/auth/AuthPage";
import BookPage from "../pages/book/BookPage";
import NewBookPage from "../pages/book/NewBookPage";
import { books, readLocalBooks } from "../features/books/catalog";
import DashboardPage from "../pages/dashboard/DashboardPage";

function Redirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return (
    <p className="page-status" role="status">
      Preusmjeravanje…
    </p>
  );
}

export default function App() {
  const auth = useAuth();
  const path = window.location.pathname.replace(/\/$/, "") || "/";

  if (auth.loading) {
    return (
      <p className="page-status" role="status">
        Učitavanje…
      </p>
    );
  }

  const owner = auth.user?.username || "preview";
  const account = {
    name: auth.user?.displayName || auth.user?.username || "Profesor",
    preview: !auth.user,
    busy: auth.busy,
    onLogout: auth.logout,
  };
  if (path === "/books/new") {
    if (!auth.user && !import.meta.env.DEV) return <Redirect to="/" />;
    return <NewBookPage owner={owner} {...account} />;
  }
  let catalog = account.preview ? books : [];
  let catalogError = "";
  if (path === "/dashboard" || path.startsWith("/books/")) {
    try {
      catalog = [...catalog, ...readLocalBooks(owner)];
    } catch {
      catalogError =
        "Lokalnu knjižnicu nije moguće učitati. Spremljeni podaci nisu promijenjeni.";
    }
  }

  if (path.startsWith("/books/")) {
    if (!auth.user && !import.meta.env.DEV) return <Redirect to="/" />;
    const book = catalog.find((item) => path === `/books/${item.slug}`);
    if (!book)
      return (
        <main className="page-status">
          <h1>Lektira nije pronađena</h1>
          <a href="/dashboard">Natrag u knjižnicu</a>
        </main>
      );
    return (
      <BookPage
        book={book}
        owner={auth.user?.username || "preview"}
        name={auth.user?.displayName || auth.user?.username || "Profesor"}
        preview={!auth.user}
        busy={auth.busy}
        message={auth.error}
        onLogout={auth.logout}
      />
    );
  }

  if (path === "/dashboard") {
    // Development preview contains only public example data, never a fake session.
    if (!auth.user && !import.meta.env.DEV) return <Redirect to="/" />;
    return (
      <DashboardPage
        books={catalog}
        catalogError={catalogError}
        name={auth.user?.displayName || auth.user?.username || "Profesor"}
        preview={!auth.user}
        busy={auth.busy}
        message={auth.error}
        onLogout={auth.logout}
      />
    );
  }

  if (path === "/") {
    if (auth.user) return <Redirect to="/dashboard" />;
    return (
      <AuthPage
        busy={auth.busy}
        error={auth.error}
        clearError={auth.clearError}
        onLogin={auth.login}
      />
    );
  }

  return (
    <main className="page-status">
      <h1>Stranica nije pronađena</h1>
      <a href="/">Povratak na početnu</a>
    </main>
  );
}
