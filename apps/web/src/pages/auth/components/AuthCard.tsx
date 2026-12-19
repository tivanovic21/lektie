import { useState, type FormEvent } from "react";
type Mode = "login" | "register";
type Props = {
  busy: boolean;
  error: string;
  clearError: () => void;
  onLogin: (login: string, password: string) => Promise<void>;
};

export default function AuthCard({ busy, error, clearError, onLogin }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  function changeMode(next: Mode) {
    clearError();
    setMode(next);
    setMessage("");
    setVisible(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMessage("");
    if (mode === "register") {
      if (data.get("password") !== data.get("confirmPassword")) {
        setMessage("Lozinke se ne podudaraju. Provjerite ponovljenu lozinku.");
        return;
      }
      setMessage(
        "Obrazac je ispravno ispunjen. Registracija još nije dostupna i račun nije kreiran. Podaci nisu poslani ni spremljeni.",
      );
      return;
    }
    await onLogin(
      String(data.get("login")).trim(),
      String(data.get("password")),
    );
  }

  return (
    <section className="auth-card" aria-labelledby="form-title">
      <div
        className="mode-switch"
        aria-label="Odaberite prijavu ili registraciju"
      >
        <button
          type="button"
          aria-pressed={mode === "login"}
          className={mode === "login" ? "active" : ""}
          disabled={busy}
          onClick={() => changeMode("login")}
        >
          Prijava
        </button>
        <button
          type="button"
          aria-pressed={mode === "register"}
          className={mode === "register" ? "active" : ""}
          disabled={busy}
          onClick={() => changeMode("register")}
        >
          Registracija
        </button>
      </div>
      <div className="form-heading">
        <span className="welcome-icon" aria-hidden="true">
          {mode === "login" ? "👋" : "📚"}
        </span>
        <h2 id="form-title">
          {mode === "login" ? "Dobro došli natrag!" : "Pridružite se Studiju"}
        </h2>
        <p>
          {mode === "login"
            ? "Prijavite se i nastavite stvarati dobre zadatke."
            : "Vaše znanje. Njihova sljedeća omiljena knjiga."}
        </p>
      </div>
      <form key={mode} onSubmit={submit}>
        <fieldset
          disabled={busy}
          className={mode === "register" ? "registration-fields" : undefined}
        >
          {mode === "register" && (
            <label>
              Ime i prezime
              <input
                name="displayName"
                autoComplete="name"
                placeholder="npr. Ana Horvat"
                required
                maxLength={100}
              />
            </label>
          )}
          <label>
            Korisničko ime
            <input
              name="login"
              autoComplete="username"
              placeholder="Vaše korisničko ime"
              required
              maxLength={100}
              pattern=".*\S.*"
            />
          </label>
          <label>
            Lozinka
            <span className="password-field">
              <input
                name="password"
                type={visible ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder={
                  mode === "login" ? "Vaša lozinka" : "Najmanje 8 znakova"
                }
                required
                minLength={mode === "register" ? 8 : undefined}
                aria-describedby={
                  mode === "register" ? "password-hint" : undefined
                }
              />
              <button
                type="button"
                className="visibility-button"
                aria-label={visible ? "Sakrij lozinku" : "Prikaži lozinku"}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {visible && <path d="m3 3 18 18" />}
                </svg>
              </button>
            </span>
            {mode === "register" && (
              <span className="field-hint" id="password-hint">
                Upotrijebite najmanje 8 znakova.
              </span>
            )}
          </label>
          {mode === "register" && (
            <>
              <label>
                Ponovite lozinku
                <input
                  name="confirmPassword"
                  type={visible ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Ponovno unesite lozinku"
                  required
                  minLength={8}
                />
              </label>
              <p className="notice">
                Registracija je u pripremi. Možete isprobati obrazac, ali račun
                se još neće kreirati.
              </p>
            </>
          )}
          <button className="primary-button" type="submit">
            {busy
              ? "Prijava…"
              : mode === "login"
                ? "Prijavi se"
                : "Provjeri podatke"}
            <span aria-hidden="true">→</span>
          </button>
        </fieldset>
      </form>
      <p className="switch-caption">
        {mode === "login" ? "Još nemate račun?" : "Već imate račun?"}{" "}
        <button
          disabled={busy}
          onClick={() => changeMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Registrirajte se" : "Prijavite se"}
        </button>
      </p>
      {(message || error) && (
        <p className="form-message" role="status">
          {message || error}
        </p>
      )}
      <div className="card-footer">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z" />
          <path d="m8 12 3 3 5-6" />
        </svg>
        Za one koji čitanju daju smisao.
      </div>
    </section>
  );
}
