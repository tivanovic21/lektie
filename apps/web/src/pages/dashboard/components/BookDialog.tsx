import { useId, type RefObject } from "react";

export type BookDialogKind = "new" | "book";
type Props = {
  dialog: RefObject<HTMLDialogElement | null>;
  kind: BookDialogKind;
};

export default function BookDialog({ dialog, kind }: Props) {
  const titleId = useId();
  const descriptionId = useId();
  return (
    <dialog
      ref={dialog}
      className="studio-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="dialog-heading">
        <span className="step-icon blue" aria-hidden="true">
          📖
        </span>
        <button
          className="quiet-button"
          aria-label="Zatvori"
          onClick={() => dialog.current?.close()}
        >
          ✕
        </button>
      </div>
      <h2 id={titleId}>
        {kind === "new" ? "Nova lektira" : "Čudnovate zgode šegrta Hlapića"}
      </h2>
      {kind === "book" && (
        <p className="dialog-author">Ivana Brlić-Mažuranić</p>
      )}
      <p id={descriptionId}>
        {kind === "new"
          ? "Dodavanje lektira bit će dostupno u sljedećem koraku. Ovdje ćete unositi knjigu i pripremati njezina poglavlja."
          : "Ovo je primjer lektire za pregled dashboarda. Uređivanje poglavlja i zadataka bit će dostupno u sljedećem koraku."}
      </p>
      <button
        className="primary-button"
        onClick={() => dialog.current?.close()}
      >
        Natrag u knjižnicu
      </button>
    </dialog>
  );
}
