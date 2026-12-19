export default function AuthIntro() {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <span className="eyebrow">LEKTIE STUDIO</span>
      <h1 id="intro-title">
        Dobre priče.
        <br />
        Još bolje <span>razumijevanje.</span>
      </h1>
      <p className="intro-description">
        Mjesto gdje vaše znanje postaje podrška učenicima. Stvarajte sadržaj
        koji ih vodi kroz knjigu, poglavlje po poglavlje.
      </p>
      <div className="workflow" aria-label="Kako radi Lektie Studio">
        <div className="workflow-item">
          <span className="step-icon blue" aria-hidden="true">
            📖
          </span>
          <div>
            <h2>Dodajte lektiru</h2>
            <p>Svaka nova priča počinje knjigom.</p>
          </div>
          <span className="step-number">01</span>
        </div>
        <div className="workflow-item">
          <span className="step-icon green" aria-hidden="true">
            🧩
          </span>
          <div>
            <h2>Izradite zadatke</h2>
            <p>Pitanja koja potiču razumijevanje.</p>
          </div>
          <span className="step-number">02</span>
        </div>
        <div className="workflow-item">
          <span className="step-icon yellow" aria-hidden="true">
            🚀
          </span>
          <div>
            <h2>Provjerite i objavite</h2>
            <p>Vaš sadržaj, spreman za učenike.</p>
          </div>
          <span className="step-number">03</span>
        </div>
      </div>
      <p className="motto">
        <span aria-hidden="true">✦</span> Pročitaj. Zapamti. Položi.
      </p>
    </section>
  );
}
