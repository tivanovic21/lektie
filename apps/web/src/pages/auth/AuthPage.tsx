import Brand from "../../components/Brand";
import AuthCard from "./components/AuthCard";
import AuthIntro from "./components/AuthIntro";
import "./auth.css";

type Props = {
  busy: boolean;
  error: string;
  clearError: () => void;
  onLogin: (login: string, password: string) => Promise<void>;
};
const currentYear = new Date().getFullYear();

export default function AuthPage({ busy, error, clearError, onLogin }: Props) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Brand />
        <span className="header-caption">Prostor za profesore i urednike</span>
      </header>
      <main className="auth-layout">
        <AuthIntro />
        <AuthCard
          busy={busy}
          error={error}
          clearError={clearError}
          onLogin={onLogin}
        />
      </main>
      <footer className="site-footer">
        <span>© {currentYear} Lektie Studio</span>
        <span>Stvoreno za priče koje ostaju.</span>
      </footer>
    </div>
  );
}
