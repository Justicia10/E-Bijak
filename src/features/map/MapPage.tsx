import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { GameDialog } from "../../components/GameDialog";
import { EffectsButton, MusicButton, SettingList, SettingsIcon } from "../../components/Settings";
import { missionPath, missions } from "../../data/curriculum";
import { usePreferences } from "../../hooks/usePreferences";
import { asset, cssUrl } from "../../lib/asset";
import { leaveScene, motionEnabled, playPop, playTone } from "../../lib/scene";
import { ListenButton } from "../../components/ListenButton";
import { missionStatus, useSession } from "../../state/SessionContext";

// L-02 Beranda & Daftar Isi Interaktif, berupa Peta Petualangan.
// Tampilan dipindahkan dari resources/views/adventure/map.blade.php dan resources/js/adventure.js versi Laravel.
export function MapPage() {
  const { student, exit } = useSession();
  const navigate = useNavigate();
  const preferences = usePreferences();
  const root = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const worldMotion = useRef<gsap.core.Timeline | null>(null);
  const [current, setCurrent] = useState(0);
  const [dialog, setDialog] = useState<"settings" | "how-to" | "exit" | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const location = useLocation();
  // Daftar Isi terbuka otomatis setelah masuk dari halaman awal atau dari tombol Daftar Isi di setiap bab.
  const [tocOpen, setTocOpen] = useState(() => Boolean((location.state as { daftarIsi?: boolean } | null)?.daftarIsi));
  const status = missionStatus(student);
  const completed = Object.values(status).filter(Boolean).length;
  const recommended = missions.find((mission) => !status[mission.slug]) ?? missions[0];

  useEffect(() => {
    document.title = "Peta Petualangan | E-BIJAK";
    // Hapus penanda supaya Daftar Isi tidak terbuka lagi saat halaman dimuat ulang.
    if ((location.state as { daftarIsi?: boolean } | null)?.daftarIsi) navigate(".", { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const started: Record<string, boolean> = {
    "amati-prediksi": (student?.chapterOne.unlockedScene ?? 1) > 1,
    "eksplorasi-bacaan": (student?.chapterTwo.unlockedScene ?? 1) > 1,
    "pilih-aksimu": (student?.chapterThree.unlockedScene ?? 1) > 1,
    "evaluasi-refleksi": Object.keys(student?.quiz.answers ?? {}).length > 0,
  };


  // Animasi dunia: daun, kilau air, awan, kupu-kupu, dan tim penjelajah.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: !motionEnabled() });
      worldMotion.current = timeline;
      timeline
        .to(".leaf", { x: 24, y: -15, rotation: 55, duration: 3.5, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.55 }, 0)
        .to(".glimmer", { x: 15, opacity: 0.2, duration: 1.7, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.43 }, 0)
        .to(".cloud-drift", { x: 62, opacity: 0.5, duration: 16, repeat: -1, yoyo: true, ease: "sine.inOut" }, 0)
        .to(".map-butterfly", { x: 44, y: -28, rotation: -23, duration: 3.7, repeat: -1, yoyo: true, ease: "sine.inOut" }, 0)
        .to(".sunlight", { opacity: 0.35, duration: 5.8, repeat: -1, yoyo: true, ease: "sine.inOut" }, 0)
        .to(".map-cast img", { y: -4, scaleY: 1.014, transformOrigin: "center bottom", duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" }, 0);
      if (motionEnabled()) {
        gsap.from(".hud > *, .mission-link", { opacity: 0, y: 8, duration: 0.36, stagger: 0.045, clearProps: "opacity,transform" });
      }
    }, element);
    const moveX = gsap.quickTo(element.querySelector(".map-effects"), "x", { duration: 0.7 });
    const moveY = gsap.quickTo(element.querySelector(".map-effects"), "y", { duration: 0.7 });
    const follow = (event: PointerEvent) => {
      if (!motionEnabled() || event.pointerType !== "mouse") return;
      const bounds = element.getBoundingClientRect();
      moveX(((event.clientX - bounds.left) / bounds.width - 0.5) * 20);
      moveY(((event.clientY - bounds.top) / bounds.height - 0.5) * 12);
    };
    const reset = () => {
      moveX(0);
      moveY(0);
    };
    element.addEventListener("pointermove", follow);
    element.addEventListener("pointerleave", reset);
    return () => {
      element.removeEventListener("pointermove", follow);
      element.removeEventListener("pointerleave", reset);
      context.revert();
    };
  }, []);

  useEffect(() => {
    worldMotion.current?.paused(!preferences.motion);
  }, [preferences.motion]);

  // Geser peta dengan tombol, titik, panah keyboard, atau seret mouse.
  useEffect(() => {
    const element = scroll.current;
    if (!element) return;
    const pins = [...element.querySelectorAll<HTMLElement>(".map-snap")];
    const effects = element.querySelector<HTMLElement>(".map-effects");
    const snapIndex = (left: number) =>
      Math.max(0, Math.min(pins.length - 1, Math.round((left * (pins.length - 1)) / Math.max(1, element.scrollWidth - element.clientWidth))));
    const update = () => {
      setCurrent(snapIndex(element.scrollLeft));
      if (effects) effects.style.translate = motionEnabled() ? `${element.scrollLeft * 0.15}px 0` : "";
    };
    let drag: { id: number; x: number; left: number; last: number; time: number; speed: number } | null = null;
    let warped = false;
    const down = (event: PointerEvent) => {
      warped = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, left: element.scrollLeft, last: event.clientX, time: performance.now(), speed: 0 };
    };
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const delta = drag.x - event.clientX;
      if (!warped && Math.abs(delta) < 7) return;
      if (!warped) {
        warped = true;
        element.classList.add("is-dragging");
        element.setPointerCapture(event.pointerId);
      }
      const now = performance.now();
      drag.speed = (drag.last - event.clientX) / Math.max(12, now - drag.time);
      drag.last = event.clientX;
      drag.time = now;
      element.scrollLeft = drag.left + delta;
    };
    const finish = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      if (warped) {
        const impulse = motionEnabled() && performance.now() - drag.time < 80 ? drag.speed * 120 : 0;
        element.classList.remove("is-dragging");
        goTo(snapIndex(element.scrollLeft + impulse));
      }
      drag = null;
    };
    const click = (event: MouseEvent) => {
      if (!warped || event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
      warped = false;
    };
    const preventDrag = (event: Event) => event.preventDefault();
    element.addEventListener("scroll", update, { passive: true });
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    element.addEventListener("dragstart", preventDrag);
    element.addEventListener("click", click, true);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(element);
    update();
    return () => {
      element.removeEventListener("scroll", update);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      element.removeEventListener("dragstart", preventDrag);
      element.removeEventListener("click", click, true);
      observer?.disconnect();
    };
  }, []);

  function goTo(index: number) {
    const element = scroll.current;
    const pins = element ? [...element.querySelectorAll<HTMLElement>(".map-snap")] : [];
    const pin = pins[Math.max(0, Math.min(pins.length - 1, index))];
    if (!element || !pin) return;
    if (typeof element.scrollTo === "function") element.scrollTo({ left: pin.offsetLeft, behavior: motionEnabled() ? "smooth" : "instant" });
  }

  const go = (to: string) => (event: React.MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    playTone(659, 880);
    leaveScene(() => navigate(to));
  };

  const name = student?.nama ?? "Sahabat BIJAK";

  return (
    <div className="map-page">
      <main className="adventure" aria-labelledby="map-title" ref={root} style={{ "--avatar-art": cssUrl("assets/environment/taman-sekolah.webp") } as CSSProperties}>
        <header className="hud">
          <div className="player">
            <span className="avatar" aria-hidden="true" />
            <div>
              <strong>Halo, {name}!</strong>
              <small>{student?.kelas ? `Kelas ${student.kelas}` : "Penjelajah sekolah"}</small>
            </div>
          </div>

          <div className="map-title">
            <h1 id="map-title">Peta Petualangan</h1>
            <p>Pilih lokasi dan mulai misimu!</p>
          </div>

          <div className="controls">
            <div className="progress">
              <div>
                <strong>{completed * 25}%</strong> <span>{completed}/4 misi selesai</span>
              </div>
              <progress value={completed} max={4} aria-label="Misi selesai" />
            </div>
            <MusicButton />
            <EffectsButton />
            <button type="button" className="icon-button" aria-label="Pengaturan" title="Pengaturan" onClick={() => { playTone(); setDialog("settings"); }}>
              <SettingsIcon />
            </button>
          </div>
        </header>

        <div className="map-scroll" ref={scroll} tabIndex={0} role="region" aria-label="Jalur misi. Geser atau gunakan tombol panah untuk menjelajah."
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            goTo(current + (event.key === "ArrowRight" ? 1 : -1));
          }}
        >
          <div className="map-world" style={{ "--panorama": cssUrl("assets/adventure/environment/jalur-misi-gouache.webp") } as CSSProperties}>
            <div className="map-art" aria-hidden="true" />
            {missions.map((mission, index) => (
              <span key={mission.slug} className="map-snap" style={{ "--stop": index } as CSSProperties} aria-hidden="true" />
            ))}
            <div className="map-effects" aria-hidden="true">
              <i className="sunlight" /><i className="leaf" /><i className="leaf" /><i className="leaf" /><i className="glimmer" /><i className="glimmer" />
              <i className="cloud-drift" /><i className="map-butterfly" />
            </div>
            <div className="map-cast">
              <img src={asset("assets/adventure/characters/tim-penjelajah-gouache.webp")} alt="Siswa membawa teropong dan peta, ditemani maskot hijau beransel" />
            </div>

            <ol className="missions" aria-label="Lokasi misi">
              {missions.map((mission) => {
                const done = status[mission.slug];
                const next = mission.slug === recommended.slug && !done;
                return (
                  <li key={mission.slug} className={`mission-pin ${mission.color}${done ? " is-done" : ""}${next ? " is-recommended" : ""}`}>
                    <Link
                      className="mission-link"
                      to={missionPath(mission.slug)}
                      onClick={go(missionPath(mission.slug))}
                      onPointerEnter={(event) => {
                        if (event.pointerType === "mouse" && navigator.userActivation?.hasBeenActive) playTone(392, 494, 0.022);
                      }}
                    >
                      <span className="mission-number">{done ? "✓" : mission.number}</span>
                      <span className="mission-label">
                        <span className="mission-location">
                          {mission.chapter} · {done ? "Selesai" : next ? "Disarankan" : mission.location}
                        </span>
                        <strong>{mission.title}</strong>
                      </span>
                      <svg className="mission-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="map-arrows" aria-label="Geser peta">
          <button className="icon-button map-prev" type="button" aria-label="Geser ke kiri" disabled={current === 0} onClick={() => goTo(current - 1)}>‹</button>
          <button className="icon-button map-next" type="button" aria-label="Geser ke kanan" disabled={current === missions.length - 1} onClick={() => goTo(current + 1)}>›</button>
        </div>
        <nav className="map-dots" aria-label="Posisi pada peta">
          {missions.map((mission, index) => (
            <button key={mission.slug} type="button" aria-label={`Lihat ${mission.title}`} aria-current={current === index ? "true" : undefined} onClick={() => goTo(index)} />
          ))}
        </nav>

        <aside className="guide">
          <button type="button" className="guide-button" aria-label="Tips dari maskot" aria-expanded={guideOpen} aria-controls="guide-message" onClick={() => { setGuideOpen(!guideOpen); playTone(); }}>
            <span className="avatar" aria-hidden="true" />
            <span>Tips dari maskot</span>
          </button>
          <div className="guide-message" id="guide-message" hidden={!guideOpen}>
            <p>
              Halo, {name}! Peta ini adalah daftar isimu. Kamu bisa memilih lokasi mana saja, tetapi petualangan paling seru dimulai dari {recommended.chapter}: {recommended.title}.
            </p>
          </div>
        </aside>

        <nav className="map-shortcuts" aria-label="Informasi">
          <button type="button" className="guide-button map-toc-button" aria-haspopup="dialog" onClick={() => { playTone(); setTocOpen(true); }}>
            <span aria-hidden="true">▦</span> Daftar Isi
          </button>
          <Link className="guide-button" to="/info/petunjuk" onClick={go("/info/petunjuk")}>Petunjuk</Link>
          <Link className="guide-button" to="/info/cp-tp" onClick={go("/info/cp-tp")}>CP, TP, &amp; ITP</Link>
          <Link className="guide-button" to="/info/profil" onClick={go("/info/profil")}>Profil</Link>
          <Link className="game-button map-start" to={missionPath(recommended.slug)} onClick={go(missionPath(recommended.slug))}>
            {completed === 0 ? "Mulai dari Bab 1" : `Lanjut ke ${recommended.chapter}`} <span aria-hidden="true">›</span>
          </Link>
        </nav>
      </main>

      <GameDialog open={tocOpen} onClose={() => setTocOpen(false)} className="game-dialog toc-dialog" labelledBy="toc-title" describedBy="toc-intro">
        <header className="toc-head">
          <p className="toc-mission">Petualangan Membaca: Misteri Bau di Belakang Kantin</p>
          <h2 id="toc-title">Daftar Isi Interaktif</h2>
          <div className="toc-intro-row">
            <p id="toc-intro">
              Halo, {name}! Pilih bab yang ingin kamu pelajari, atau klik <strong>Mulai dari Bab 1</strong> untuk mengikuti petualangan secara berurutan!
            </p>
            <ListenButton text="Ini adalah Beranda dan Daftar Isi petualanganmu di E-BIJAK. Mulai dari Bab 1 untuk menebak misteri, atau lompat ke bab tertentu lewat kartu Daftar Isi." />
          </div>
        </header>
        <ol className="toc-grid">
          {missions.map((mission) => {
            const done = status[mission.slug];
            const label = done ? "Selesai" : started[mission.slug] ? "Sedang dikerjakan" : "Belum mulai";
            return (
              <li key={mission.slug}>
                <Link
                  className={`toc-card ${mission.color}`}
                  data-status={done ? "done" : started[mission.slug] ? "started" : "new"}
                  to={missionPath(mission.slug)}
                  onClick={go(missionPath(mission.slug))}
                  onPointerEnter={(event) => {
                    // Storyboard L-02: suara pop halus saat kursor diarahkan ke kartu Daftar Isi.
                    if (event.pointerType === "mouse") playPop();
                  }}
                >
                  <span className="toc-icon" aria-hidden="true">{mission.icon}</span>
                  <span className="toc-text">
                    <small>{mission.chapter}</small>
                    <strong>{mission.tocTitle}</strong>
                    <span>{mission.summary}</span>
                  </span>
                  <span className="toc-badge">{done ? "✓ " : ""}{label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <footer className="toc-foot">
          <nav className="toc-links" aria-label="Informasi">
            <Link to="/info/petunjuk" onClick={go("/info/petunjuk")}>Petunjuk</Link>
            <Link to="/info/cp-tp" onClick={go("/info/cp-tp")}>CP, TP, &amp; ITP</Link>
            <Link to="/info/profil" onClick={go("/info/profil")}>Profil</Link>
          </nav>
          <div className="toc-actions">
            <button type="button" className="game-button neutral" onClick={() => setTocOpen(false)}>Lihat Peta</button>
            <Link className="game-button" to={missionPath(recommended.slug)} onClick={go(missionPath(recommended.slug))} autoFocus>
              {completed === 0 ? "Mulai dari Bab 1" : `Lanjut ke ${recommended.chapter}`} <span aria-hidden="true">›</span>
            </Link>
          </div>
        </footer>
      </GameDialog>

      <GameDialog open={dialog === "settings"} onClose={() => setDialog((value) => (value === "settings" ? null : value))} labelledBy="settings-title">
        <h2 id="settings-title">Pengaturan</h2>
        <SettingList items={["music", "effects", "voice", "animation"]} />
        <button type="button" className="game-button neutral" onClick={() => setDialog("how-to")}>Panduan permainan</button>
        <form method="dialog">
          <button className="game-button" autoFocus>Lanjutkan petualangan</button>
        </form>
        <button type="button" className="game-button quiet" onClick={() => setDialog("exit")}>Keluar dari petualangan</button>
      </GameDialog>

      <GameDialog open={dialog === "how-to"} onClose={() => setDialog((value) => (value === "how-to" ? null : value))} labelledBy="how-to-title">
        <h2 id="how-to-title">Panduan permainan</h2>
        <p>
          Peta ini adalah Daftar Isi. Pilih salah satu dari empat lokasi untuk membuka bab. Urutan yang disarankan adalah Bab 1 sampai Bab 4, tetapi kamu boleh kembali ke bab mana pun. Gunakan tombol pengaturan untuk mengatur musik, efek suara, atau animasi.
        </p>
        <button type="button" className="game-button" autoFocus onClick={() => setDialog("settings")}>Kembali ke pengaturan</button>
      </GameDialog>

      <GameDialog open={dialog === "exit"} onClose={() => setDialog((value) => (value === "exit" ? null : value))} labelledBy="exit-title">
        <h2 id="exit-title">Keluar dari petualangan?</h2>
        <p>Kamu akan kembali ke halaman awal. Progresmu tetap tersimpan di browser ini. Tulis nama dan kelas yang sama untuk melanjutkan.</p>
        <button type="button" className="game-button" autoFocus onClick={() => setDialog("settings")}>Tetap berpetualang</button>
        <button
          type="button"
          className="game-button quiet"
          onClick={() => {
            playTone(523, 392);
            leaveScene(() => {
              exit();
              navigate("/");
            });
          }}
        >
          Ya, keluar
        </button>
      </GameDialog>
    </div>
  );
}
