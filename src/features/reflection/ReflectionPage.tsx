import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { reflection } from "../../data/reflection";
import { asset, cssUrl } from "../../lib/asset";
import { leaveScene, motionEnabled, playChime, playRetry, playTone, playYeay } from "../../lib/scene";
import { ListenButton } from "../../components/ListenButton";
import { passed } from "../../state/quizLogic";
import { useSession } from "../../state/SessionContext";
import type { ReflectionState } from "../../state/types";
import { certificateTitle, downloadCertificate, formatDate } from "./certificate";

const backdrop = "assets/chapter-1/storybook/08-finish.webp";

// L-08: apresiasi, Jurnal "Aku Anak BIJAK", dan sertifikat. Hanya terbuka setelah skor kuis mencapai batas lulus.
export function ReflectionPage() {
  const { student, update } = useSession();
  const navigate = useNavigate();
  const saved = student!.reflection;
  const [draft, setDraft] = useState<ReflectionState>(() => ({ ...saved, promises: [0, 1, 2].map((index) => saved.promises[index] ?? "") }));
  const [error, setError] = useState("");
  const [status, setStatus] = useState(saved.savedAt ? `Jurnal tersimpan ${formatDate(saved.savedAt)}.` : "");
  const [downloading, setDownloading] = useState(false);
  const score = student!.quiz.bestScore;
  const allowed = passed(score);

  useEffect(() => {
    document.title = "Jurnal Aku Anak BIJAK | E-BIJAK";
    // Storyboard L-08: tepuk tangan meriah saat layar terbuka.
    if (allowed) playYeay();
  }, [allowed]);

  if (!allowed) return <Navigate to="/petualangan/misi/evaluasi-refleksi" replace />;

  const promises = saved.promises.map((item) => item.trim()).filter(Boolean);

  function toggleHabit(id: string) {
    playTone();
    setDraft((current) => ({
      ...current,
      habits: current.habits.includes(id) ? current.habits.filter((item) => item !== id) : [...current.habits, id],
    }));
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.drta) {
      setError("Jawab pertanyaan tentang menebak isi bacaan dulu.");
      playRetry();
      return;
    }
    const cleanPromises = draft.promises.map((item) => item.trim().slice(0, reflection.maxPromiseLength));
    if (!cleanPromises.some(Boolean)) {
      setError("Tulis minimal satu janji aksi.");
      playRetry();
      return;
    }
    const savedAt = new Date().toISOString();
    const next: ReflectionState = { ...draft, drtaNote: draft.drtaNote.trim().slice(0, 300), promises: cleanPromises, savedAt };
    update((record) => ({ ...record, reflection: next }));
    setDraft(next);
    setError("");
    setStatus(`Jurnal tersimpan ${formatDate(savedAt)}.`);
    playTone(659, 880);
  }

  async function download() {
    if (!saved.savedAt) return;
    setDownloading(true);
    try {
      await downloadCertificate({ nama: student!.nama, kelas: student!.kelas, score: score!, promises, date: formatDate(saved.savedAt) });
      playChime();
      setStatus("Sertifikat berhasil diunduh.");
    } catch {
      setStatus("Sertifikat belum bisa diunduh. Coba tombol Cetak lalu pilih Simpan sebagai PDF.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="mission-scene reflection-scene" style={{ "--info-art": cssUrl(backdrop) } as CSSProperties} aria-labelledby="reflection-title">
      <img className="mission-backdrop" src={asset(backdrop)} alt="" />
      {motionEnabled() ? (
        <div className="confetti reflection-confetti" aria-hidden="true">
          {Array.from({ length: 15 }, (_, piece) => <i key={piece} style={{ "--piece": piece } as CSSProperties} />)}
        </div>
      ) : null}

      <section className="mission-panel reflection-panel">
        <header className="reflection-banner">
          <img src={asset("assets/chapter-2/achievements/badge.png")} alt="" />
          <div>
            <p className="mission-eyebrow">Bab 4 · Misi Selesai</p>
            <h1 id="reflection-title">Hebat, {student!.nama}!</h1>
            <p className="reflection-score">
              Skor Kamu: <strong>{score}</strong>
            </p>
            <ListenButton text={reflection.voiceOver} />
          </div>
        </header>

        <div className="reflection-columns">
          <form className="reflection-journal" onSubmit={save} aria-labelledby="journal-title">
            <h2 id="journal-title">Jurnal Aku Anak BIJAK</h2>

            <fieldset>
              <legend>Kebiasaan baik yang sudah aku lakukan</legend>
              <ul className="reflection-habits">
                {reflection.habits.map((habit) => (
                  <li key={habit.id}>
                    <label>
                      <input type="checkbox" checked={draft.habits.includes(habit.id)} onChange={() => toggleHabit(habit.id)} />
                      <span aria-hidden="true">{habit.icon}</span>
                      {habit.text}
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>

            <fieldset>
              <legend>{reflection.drtaQuestion}</legend>
              <div className="reflection-feelings">
                {reflection.drtaOptions.map((option) => (
                  <label key={option.id}>
                    <input
                      type="radio"
                      name="drta"
                      checked={draft.drta === option.id}
                      onChange={() => {
                        playTone();
                        setDraft({ ...draft, drta: option.id });
                      }}
                    />
                    <span aria-hidden="true">{option.icon}</span>
                    {option.text}
                  </label>
                ))}
              </div>
              <label className="reflection-note">
                Ceritakan sedikit (boleh dikosongkan)
                <textarea rows={2} maxLength={300} value={draft.drtaNote} onChange={(event) => setDraft({ ...draft, drtaNote: event.target.value })} />
              </label>
            </fieldset>

            <fieldset>
              <legend>Janji aksiku untuk lingkungan (1–3 janji)</legend>
              {draft.promises.map((promise, index) => (
                <label key={index} className="reflection-promise">
                  <span>Janji {index + 1}</span>
                  <input
                    type="text"
                    maxLength={reflection.maxPromiseLength}
                    placeholder={reflection.promisePlaceholders[index]}
                    value={promise}
                    onChange={(event) => setDraft({ ...draft, promises: draft.promises.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)) })}
                  />
                </label>
              ))}
            </fieldset>

            {error ? <p className="chapter-notice" role="alert">{error}</p> : null}
            <div className="chapter-actions">
              <button type="submit" className="chapter-button primary">Simpan Jurnal</button>
              <span role="status">{status}</span>
            </div>
          </form>

          <aside className="reflection-certificate" aria-labelledby="certificate-title">
            <h2 id="certificate-title" className="chapter-visually-hidden">Pratinjau Sertifikat</h2>
            <div className="certificate" data-ready={saved.savedAt ? "" : undefined}>
              <img src={asset("assets/chapter-2/achievements/badge.png")} alt="" />
              <p className="certificate-title">{certificateTitle}</p>
              <p>Diberikan kepada</p>
              <p className="certificate-name">{student!.nama}</p>
              <p>
                Kelas {student!.kelas} · Skor kuis {score}
              </p>
              <p>telah menyelesaikan petualangan membaca E-BIJAK dan berjanji untuk:</p>
              {promises.length ? (
                <ol>
                  {promises.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              ) : (
                <p className="certificate-empty">Janji aksimu akan tampil di sini setelah jurnal disimpan.</p>
              )}
              <p className="certificate-date">{saved.savedAt ? formatDate(saved.savedAt) : "—"}</p>
            </div>
            <div className="chapter-actions reflection-actions">
              <button type="button" className="chapter-button primary" disabled={!saved.savedAt || downloading} onClick={download}>
                {downloading ? "Menyiapkan…" : "Unduh Sertifikat"}
              </button>
              <button type="button" className="chapter-button" disabled={!saved.savedAt} onClick={() => window.print()}>
                Cetak Sertifikat
              </button>
              <button
                type="button"
                className="chapter-button"
                disabled={!saved.savedAt}
                onClick={() => {
                  playTone(523, 392);
                  leaveScene(() => navigate("/petualangan"));
                }}
              >
                Selesai / Beranda
              </button>
            </div>
            {saved.savedAt ? null : <p className="caption">Simpan jurnal dulu untuk membuka sertifikat.</p>}
            <p className="caption">
              <Link to="/petualangan/misi/evaluasi-refleksi">Lihat kuis lagi</Link>
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}
