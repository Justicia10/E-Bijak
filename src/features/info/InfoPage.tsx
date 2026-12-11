import { useEffect, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { characters } from "../../data/characters";
import { curriculum, guideItems } from "../../data/curriculum";
import { developer } from "../../data/developer";
import { asset, cssUrl } from "../../lib/asset";
import { leaveScene, playTone } from "../../lib/scene";

const tabs = [
  { id: "petunjuk", label: "Petunjuk Penggunaan" },
  { id: "cp-tp", label: "CP, TP, & 4 ITP" },
  { id: "profil", label: "Profil Pengembang" },
] as const;

type TabId = (typeof tabs)[number]["id"];

// L-03 Petunjuk, CP/TP, & Profil Pengembang. Halaman baru dengan gaya kertas dan kayu dari peta.
export function InfoPage() {
  const params = useParams();
  const navigate = useNavigate();
  const active: TabId = tabs.some((tab) => tab.id === params.tab) ? (params.tab as TabId) : "petunjuk";

  useEffect(() => {
    document.title = `${tabs.find((tab) => tab.id === active)?.label} | E-BIJAK`;
  }, [active]);

  const back = (event: React.MouseEvent) => {
    event.preventDefault();
    playTone(523, 392);
    leaveScene(() => navigate("/petualangan"));
  };

  return (
    <main className="mission-scene info-scene" style={{ "--info-art": cssUrl("assets/adventure/environment/peta-sekolah.webp") } as CSSProperties} aria-labelledby="info-title">
      <img className="mission-backdrop" src={asset("assets/adventure/environment/peta-sekolah.webp")} alt="" />
      <section className="mission-panel info-panel">
        <header className="quiz-head">
          <div>
            <p className="mission-eyebrow">E-BIJAK · Informasi</p>
            <h1 id="info-title">Petunjuk &amp; Informasi</h1>
          </div>
          <Link className="guide-button quiz-map-link" to="/petualangan" onClick={back}>
            ‹ Beranda
          </Link>
        </header>
        <div className="info-tabs" role="tablist" aria-label="Bagian informasi">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={tab.id === active}
              aria-controls="info-panel"
              className="info-tab"
              to={`/info/${tab.id}`}
              replace
              onClick={() => playTone()}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="info-body" id="info-panel" role="tabpanel" aria-labelledby={`tab-${active}`}>
          {active === "petunjuk" ? (
            <>
              <p>Ikuti petualangan dari Bab 1 sampai Bab 4. Berikut fungsi tombol yang akan kamu temui. Kompetensi yang akan kamu capai ada di tab CP, TP, &amp; 4 ITP.</p>
              <ul className="info-guide">
                {guideItems.map((item) => (
                  <li key={item.title}>
                    <span className="info-icon" aria-hidden="true">{item.icon}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="info-note">Progresmu tersimpan otomatis di browser ini. Untuk melanjutkan di lain waktu, tulis nama dan kelas yang sama di halaman awal.</p>
            </>
          ) : null}

          {active === "cp-tp" ? (
            <>
              <dl className="info-facts">
                <div><dt>Mata Pelajaran</dt><dd>{curriculum.subject}</dd></div>
                <div><dt>Sasaran</dt><dd>{curriculum.audience}</dd></div>
                <div><dt>Pendekatan</dt><dd>{curriculum.approach}</dd></div>
              </dl>
              <h2>Capaian Pembelajaran</h2>
              <p className="info-chip">{curriculum.cpSource}</p>
              <p>{curriculum.cp}</p>
              <h2>Tujuan Pembelajaran</h2>
              <p>{curriculum.tp}</p>
              <h2>Indikator Tujuan Pembelajaran</h2>
              <ol className="info-itp">
                {curriculum.itp.map((item) => (
                  <li key={item.text}>
                    <span className="info-chip">{item.chapter} · {item.level}</span>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ol>
              <h2>Keterkaitan dengan Buku Kelas V</h2>
              <p>{curriculum.book}</p>
              <h2>Prinsip Pembelajaran Mendalam</h2>
              <ul className="info-principles">
                {curriculum.principles.map((item) => (
                  <li key={item.name}><strong>{item.name}</strong> {item.text}</li>
                ))}
              </ul>
            </>
          ) : null}

          {active === "profil" ? (
            <div className="info-profile">
              {developer.photo ? (
                <img className="info-profile-photo" src={asset(developer.photo)} alt={`Foto ${developer.name}`} />
              ) : (
                <img src={asset(characters.bijak.framePortrait ?? characters.bijak.portrait)} alt="" />
              )}
              <div>
                <h2>{developer.name}</h2>
                <p className="info-chip">{developer.role}</p>
                {developer.program || developer.institution ? (
                  <p>{[developer.program, developer.institution].filter(Boolean).join(", ")}</p>
                ) : null}
                {developer.supervisors.length ? (
                  <p>
                    <strong>Dosen Pembimbing:</strong> {developer.supervisors.join(", ")}
                  </p>
                ) : null}
                <p>{developer.description}</p>
              </div>
            </div>
          ) : null}
        </div>

        <Link className="game-button" to="/petualangan" onClick={back}>Kembali ke Beranda</Link>
      </section>
    </main>
  );
}
