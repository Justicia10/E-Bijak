import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { GameDialog } from "../../components/GameDialog";
import { ListenButton } from "../../components/ListenButton";
import { usePreferences } from "../../hooks/usePreferences";
import { asset } from "../../lib/asset";
import { MusicIcon } from "../../components/Settings";
import { leaveScene, playTone, prefersReducedMotion, savePreference } from "../../lib/scene";
import { useSession } from "../../state/SessionContext";

// L-01 Halaman Pembuka. Tampilan dipindahkan dari resources/views/welcome.blade.php versi Laravel.
export function LandingPage() {
  const { start, student } = useSession();
  const navigate = useNavigate();
  const preferences = usePreferences();
  const shell = useRef<HTMLDivElement>(null);
  const motionRef = useRef<gsap.Context | null>(null);
  const [nama, setNama] = useState(student?.nama ?? "");
  const [kelas, setKelas] = useState(student?.kelas ?? "");
  const [error, setError] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const paused = prefersReducedMotion() || !preferences.animation;

  useEffect(() => {
    document.title = "E-BIJAK | Baca, Pilah, Jaga Bumi!";
    const root = shell.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll(".brand, .topic, h1, .intro-subtitle, .intro-copy, .student-form"), {
        opacity: 0, y: 12, duration: 0.55, stagger: 0.075, clearProps: "opacity,transform",
      });
    });
    motionRef.current = gsap.context(() => {
      gsap.to(".lp-leaf", { x: 26, y: 23, rotation: 45, duration: 3.8, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.65 });
      gsap.to(".butterfly", { x: 40, y: -26, rotation: -13, duration: 4.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".lp-sunlight", { opacity: 0.45, duration: 6, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, root);
    media.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
      const garden = root.querySelector(".garden");
      const atmosphere = root.querySelector(".atmosphere");
      const scene = root.querySelector(".scene");
      if (!garden || !atmosphere || !scene) return;
      const layers = [
        { x: gsap.quickTo(garden, "x"), y: gsap.quickTo(garden, "y"), depth: 1 },
        { x: gsap.quickTo(atmosphere, "x"), y: gsap.quickTo(atmosphere, "y"), depth: 2 },
      ];
      const follow = (event: PointerEvent) => {
        if (!motionRef.current || getComputedStyle(scene).position !== "absolute") return;
        const bounds = root.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        layers.forEach((layer) => {
          layer.x(x * 12 * layer.depth);
          layer.y(y * 7 * layer.depth);
        });
      };
      const reset = () => layers.forEach((layer) => {
        layer.x(0);
        layer.y(0);
      });
      root.addEventListener("pointermove", follow);
      root.addEventListener("pointerleave", reset);
      return () => {
        root.removeEventListener("pointermove", follow);
        root.removeEventListener("pointerleave", reset);
      };
    });
    return () => {
      motionRef.current?.revert();
      motionRef.current = null;
      media.revert();
    };
  }, []);

  useEffect(() => {
    motionRef.current?.getTweens?.().forEach((tween: gsap.core.Tween) => tween.paused(paused));
    if (paused) gsap.set(shell.current?.querySelectorAll(".garden, .atmosphere") ?? [], { x: 0, y: 0 });
  }, [paused]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!nama.trim()) {
      setError("Tulis namamu terlebih dahulu.");
      document.getElementById("nama")?.focus();
      return;
    }
    if (!kelas.trim()) {
      setError("Tulis kelasmu terlebih dahulu.");
      document.getElementById("kelas")?.focus();
      return;
    }
    setError("");
    playTone(659, 880);
    start(nama, kelas);
    leaveScene(() => navigate("/petualangan", { state: { daftarIsi: true } }));
  }

  return (
    <div className="landing-page">
      <div className="site-shell" ref={shell}>
        <div className="scene">
          <img
            className="garden"
            src={asset("assets/environment/taman-sekolah.webp")}
            {...{ fetchpriority: "high" }}
            alt="Dua siswa dan maskot tunas membawa buku di taman sekolah, dekat tempat sampah terpilah."
          />
          <div className="atmosphere" aria-hidden="true">
            <div className="lp-sunlight" />
            <div className="lp-leaf leaf-one" />
            <div className="lp-leaf leaf-two" />
            <div className="lp-leaf leaf-three" />
            <div className="butterfly" />
          </div>
        </div>
        <header className="site-header">
          <a className="brand" href="#/" aria-label="E-BIJAK, beranda">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M16 15c-4-4-8-4-12-3v11c5-1 9 0 12 3 3-3 7-4 12-3V12c-4-1-8-1-12 3v11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16 12c0-6 4-8 9-8-1 5-4 8-9 8ZM15 11C10 11 8 9 7 6c5 0 7 2 8 5Z" fill="#d5ef7c" />
              </svg>
            </span>
            <span>
              <strong>E-BIJAK</strong>
              <small>Interaktif Baca Jaga Alam Kita</small>
            </span>
          </a>
          <nav className="landing-nav" aria-label="Navigasi utama">
            <button className="nav-button" type="button" aria-label="Panduan" title="Panduan" onClick={() => { playTone(); setGuideOpen(true); }}>
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M9.3 9a2.8 2.8 0 0 1 5.4 1c0 1.8-2.7 2-2.7 4m0 3h.01" /></svg>
              <span>Panduan</span>
            </button>
            <button
              className="nav-button music"
              type="button"
              aria-label="Musik latar"
              aria-pressed={preferences.music}
              title={preferences.music ? "Musik latar menyala" : "Musik latar mati"}
              onClick={() => {
                savePreference("music", !preferences.music);
                playTone();
              }}
            >
              <MusicIcon />
            </button>
            <button
              className="nav-button sound"
              type="button"
              aria-label="Suara"
              aria-pressed={preferences.effects}
              title={preferences.effects ? "Suara aktif" : "Suara mati"}
              onClick={() => {
                savePreference("effects", !preferences.effects);
                playTone();
              }}
            >
              <svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z" /><path className="sound-off" d="m16 9 5 6m0-6-5 6" /><path className="sound-on" d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" /></svg>
            </button>
            {prefersReducedMotion() ? null : (
              <button
                className="nav-button motion-toggle"
                type="button"
                aria-label="Jeda animasi"
                aria-pressed={paused}
                title={paused ? "Animasi dijeda" : "Jeda animasi"}
                onClick={() => {
                  savePreference("animation", !preferences.animation);
                  playTone();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path className="motion-pause" d="M9 5H7v14h2zm8 0h-2v14h2z" /><path className="motion-play" d="m8 5 12 7-12 7z" /></svg>
              </button>
            )}
          </nav>
        </header>

        <main className="hero" id="beranda">
          <section className="intro" aria-labelledby="judul">
            <div className="topic-row">
            <p className="topic">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-8 0-14 3-14 9a5 5 0 0 0 5 5c6 0 9-6 9-14ZM4 20l10-10" /></svg> Topik: Memilah Sampah
            </p>
              <ListenButton text="Halo, Sahabat BIJAK! Siap memecahkan misteri sambil belajar memilah sampah bersama Sari dan Raka? Yuk, tulis namamu lalu klik Mulai Petualangan!" />
            </div>
            <h1 id="judul">
              Baca, Pilah,
              <br />
              <span>Jaga Bumi!</span>
            </h1>
            <p className="intro-subtitle">Bahan Ajar Digital Interaktif Bahasa Indonesia Kelas V SD</p>
            <p className="intro-copy">Selamat Datang di E-BIJAK! Mari baca dengan teliti, pilah sampahnya, dan jaga bumi kita!</p>

            <form className="student-form" id="petualangan" onSubmit={submit} noValidate>
              {error ? <p role="alert">{error}</p> : null}
              <div className="fields">
                <label>
                  Nama Lengkap
                  <input id="nama" name="nama" type="text" placeholder="Tulis namamu" maxLength={60} value={nama} onChange={(event) => setNama(event.target.value)} required autoComplete="off" />
                </label>
                <label>
                  Kelas
                  <input id="kelas" name="kelas" type="text" placeholder="Mis. 5A" maxLength={16} value={kelas} onChange={(event) => setKelas(event.target.value)} required autoComplete="off" />
                </label>
              </div>
              <button
                className="start-button"
                type="submit"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") playTone(392, 494, 0.025);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5a1 1 0 0 1 1.5-.86l12 7a1 1 0 0 1 0 1.72l-12 7A1 1 0 0 1 7 19z" /></svg> Mulai Petualangan
              </button>
            </form>
          </section>
        </main>

        <footer className="site-footer">
          <span className="location">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></svg>Taman Sekolah
          </span>
          <ul className="bin-key" aria-label="Kategori tempat sampah">
            <li className="organik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4c-8 0-14 3-14 9a5 5 0 0 0 5 5c6 0 9-6 9-14ZM4 20l10-10" /></svg>Organik</li>
            <li className="anorganik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7 2-4a2 2 0 0 1 4 0l3 5m-4-1 4 1 1-4m0 7 3 5a2 2 0 0 1-2 3h-6m3-3-3 3 3 3m-6-3H5a2 2 0 0 1-2-3l3-5m-4 1 4-1 1 4" /></svg>Anorganik</li>
            <li className="b3"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 21h20zm0 7v4m0 3h.01" /></svg>B3</li>
          </ul>
        </footer>

        <GameDialog open={guideOpen} onClose={() => setGuideOpen(false)} className="" labelledBy="panduan-judul" id="panduan">
          <form method="dialog">
            <h2 id="panduan-judul">Panduan</h2>
            <p>
              Isi nama dan kelasmu, lalu pilih <strong>Mulai Petualangan</strong>. Gunakan tombol suara untuk mengatur bunyi dan tombol jeda untuk menghentikan animasi taman.
            </p>
            <p>Progres tersimpan di browser ini. Untuk melanjutkan, tulis lagi nama dan kelas yang sama.</p>
            <button className="start-button" autoFocus>
              Tutup
            </button>
          </form>
        </GameDialog>
      </div>
    </div>
  );
}
