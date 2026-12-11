import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { characters } from "../data/characters";
import { usePreferences } from "../hooks/usePreferences";
import { asset } from "../lib/asset";
import { leaveScene, motionEnabled, playTone } from "../lib/scene";
import { stopVoice } from "../lib/speech";
import { useSession } from "../state/SessionContext";
import { GameDialog } from "./GameDialog";
import { EffectsButton, MusicButton, SettingList, SettingsIcon } from "./Settings";

export interface SceneContext {
  /** Tahap ini sedang tampil. */
  active: boolean;
  /** Baris dialog utama tahap ini. */
  lineIndex: number;
  setLineIndex: (index: number) => void;
}

interface ChapterFrameProps {
  className: string;
  style?: CSSProperties;
  eyebrow: string;
  title: string;
  stages: string[];
  scene: number;
  /** Jumlah baris dialog utama pada tahap tertentu (0 jika tidak ada). */
  stageDialogueLength: (scene: number) => number;
  /** Nilai CSS gambar latar tahap, dipakai sebagai halaman yang berbalik. */
  worldFor: (scene: number) => string;
  /** Memeriksa dan menyimpan perpindahan. Mengembalikan pesan jika kegiatan belum selesai. */
  onNavigate: (scene: number) => string | null | Promise<string | null>;
  renderScene: (scene: number, context: SceneContext) => ReactNode;
  finish: { label: string; to: string };
  simpleIcons?: boolean;
  /** Nama tahap untuk judul h2 bila berbeda dari `stages`, misalnya "Ringkasan Misi Kedua". */
  stageTitle?: (scene: number) => string;
  /** Teks tombol maju bila berbeda dari "Selanjutnya", misalnya "Lanjut Segmen". */
  nextLabel?: (scene: number) => string | undefined;
  /** Elemen tambahan di dalam <main>, misalnya umpan balik atau dialog. */
  children?: ReactNode;
  /** Dipanggil setiap tahap berganti (untuk menghentikan suara/video). */
  onSceneChange?: () => void;
  busy?: boolean;
}

/** Kerangka bab: bilah atas, progres, panggung tahap dengan animasi balik halaman, dan navigasi. */
export function ChapterFrame(props: ChapterFrameProps) {
  const { className, style, eyebrow, title, stages, scene, stageDialogueLength, worldFor, onNavigate, renderScene, finish, simpleIcons, children } = props;
  const { student } = useSession();
  const preferences = usePreferences();
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [shown, setShown] = useState(scene);
  const [turning, setTurning] = useState<{ from: number; direction: number; world: string } | null>(null);
  const [lineIndex, setLineIndex] = useState(0);
  const [navigating, setNavigating] = useState(false);
  const [requirement, setRequirement] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const onSceneChange = useRef(props.onSceneChange);
  onSceneChange.current = props.onSceneChange;
  const shownRef = useRef(shown);
  const firstRender = useRef(true);
  const total = stages.length;

  // Tahap berganti (dari state tersimpan): jalankan animasi balik halaman seperti versi lama.
  useLayoutEffect(() => {
    if (scene === shownRef.current) return;
    const from = shownRef.current;
    shownRef.current = scene;
    setShown(scene);
    setLineIndex(0);
    stopVoice();
    onSceneChange.current?.();
    if (motionEnabled()) setTurning({ from, direction: Math.sign(scene - from), world: worldFor(from) });
  }, [scene, worldFor]);

  useLayoutEffect(() => {
    if (!turning) return;
    const outgoing = sectionRefs.current[turning.from - 1];
    if (!outgoing) {
      setTurning(null);
      return;
    }
    const forward = turning.direction > 0;
    const timeline = gsap.timeline({
      onComplete() {
        gsap.set(outgoing, { clearProps: "transform,transformOrigin" });
        for (const property of ["--page-shade", "--page-curve"]) outgoing.style.removeProperty(property);
        setTurning(null);
      },
    });
    timeline.fromTo(
      outgoing,
      { transformPerspective: 1400, transformOrigin: forward ? "left center" : "right center", rotationY: 0, "--page-shade": 0, "--page-curve": "0px" },
      { rotationY: forward ? -94 : 94, "--page-shade": 0.85, "--page-curve": "38px", duration: 0.74, ease: "power2.inOut" },
    );
    return () => {
      timeline.kill();
    };
  }, [turning]);

  // Panggung tidak bisa diklik selama halaman berbalik.
  useEffect(() => {
    if (turning) stageRef.current?.setAttribute("inert", "");
    else stageRef.current?.removeAttribute("inert");
  }, [turning]);

  // Setelah tahap baru tampil: kembali ke atas dan fokus ke judul tahap.
  const focusPending = useRef(false);
  useEffect(() => {
    if (shown !== scene) return;
    focusPending.current = true;
  }, [shown, scene]);
  useEffect(() => {
    if (turning || !focusPending.current || shownRef.current !== shown) return;
    focusPending.current = false;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (stageRef.current && stageRef.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
    if (!document.querySelector("dialog[open]")) {
      (sectionRefs.current[shown - 1]?.querySelector("h2") as HTMLElement | null)?.focus({ preventScroll: true });
    }
  }, [shown, turning]);

  // Menyesuaikan skala isi tahap agar muat di layar laptop (sama seperti fitScene di versi lama).
  const fitScene = useCallback(() => {
    const stage = stageRef.current;
    const content = contentRefs.current[shownRef.current - 1];
    const section = sectionRefs.current[shownRef.current - 1];
    if (!stage || !content || !section) return;
    const height = content.offsetHeight;
    const titleSpace = (section.querySelector(".scene-title") as HTMLElement | null)?.offsetHeight ?? 0;
    content.style.setProperty("--scene-title-space", `${titleSpace + 6}px`);
    const desktop = window.matchMedia("(min-width: 921px)").matches;
    const scale = desktop && height ? Math.min(1, Math.max(0, stage.clientHeight - titleSpace - 16) / height) : 1;
    content.style.setProperty("--scene-fit", scale.toFixed(4));
  }, []);

  useLayoutEffect(() => {
    fitScene();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fitScene);
    if (stageRef.current) observer.observe(stageRef.current);
    contentRefs.current.forEach((content) => content && observer.observe(content));
    return () => observer.disconnect();
  }, [fitScene, shown]);

  const dialogueLength = stageDialogueLength(shown);
  const dialoguePending = dialogueLength > 0 && lineIndex < dialogueLength - 1;

  async function move(direction: number) {
    if (navigating || turning || props.busy) return;
    if (direction > 0 && dialoguePending) {
      setLineIndex(lineIndex + 1);
      playTone();
      return;
    }
    if (direction < 0 && dialogueLength > 0 && lineIndex > 0) {
      setLineIndex(lineIndex - 1);
      playTone();
      return;
    }
    setNavigating(true);
    try {
      const error = await onNavigate(shown + direction);
      if (error) {
        stopVoice();
        setRequirement(error);
      } else {
        playTone();
      }
    } finally {
      setNavigating(false);
    }
  }

  const leave = (to: string, state?: unknown) => (event: React.MouseEvent) => {
    event.preventDefault();
    stopVoice();
    playTone(659, 880);
    leaveScene(() => navigate(to, { state }));
  };

  const bijak = characters.bijak;
  const disabled = navigating || Boolean(turning) || props.busy;

  return (
    <main
      className={`${className}${preferences.motion ? "" : " chapter-no-motion"}`}
      data-current-scene={shown}
      style={style}
    >
      <header className="chapter-hud">
        <Link className="chapter-button chapter-map" to="/petualangan" state={{ daftarIsi: true }} onClick={leave("/petualangan", { daftarIsi: true })}>
          <span aria-hidden="true">‹</span> Daftar Isi
        </Link>
        <div className="chapter-heading">
          <p>{eyebrow}</p>
          <h1>{title}</h1>
        </div>
        <div className="chapter-tools">
          <div className="chapter-student">
            <img src={asset(bijak.portrait)} alt="" />
            <strong>{student?.nama}</strong>
            <span>Kelas {student?.kelas}</span>
          </div>
          <MusicButton simple={simpleIcons} />
          <EffectsButton simple={simpleIcons} />
          <button type="button" className="icon-button" aria-label="Pengaturan dan jeda" title="Pengaturan" onClick={() => setSettingsOpen(true)}>
            {simpleIcons ? <span aria-hidden="true">⚙</span> : <SettingsIcon />}
          </button>
        </div>
      </header>

      <div className="chapter-progress">
        <span>
          Tahap {shown} dari {total}
        </span>
        <progress value={shown} max={total} aria-label="Tahap kegiatan" />
      </div>

      <div className="chapter-stage" ref={stageRef}>
        {stages.map((name, index) => {
          const number = index + 1;
          const isTurning = turning?.from === number;
          const turningStyle = isTurning
            ? ({ "--outgoing-world": turning.world, "--page-angle": turning.direction > 0 ? "90deg" : "270deg" } as CSSProperties)
            : undefined;
          return (
            <section
              key={number}
              ref={(element) => {
                sectionRefs.current[index] = element;
              }}
              className={`chapter-scene${props.className.includes("chapter-two") ? " library-scene" : ""}${isTurning ? " is-turning" : ""}`}
              data-scene={number}
              aria-labelledby={`chapter-scene-${number}`}
              hidden={number !== shown && !isTurning}
              style={turningStyle}
            >
              <h2 className="scene-title" id={`chapter-scene-${number}`} tabIndex={-1}>
                {props.stageTitle?.(number) ?? name}
              </h2>
              <div
                className="chapter-scene-content"
                data-scene-content=""
                ref={(element) => {
                  contentRefs.current[index] = element;
                }}
              >
                {renderScene(number, {
                  active: number === shown && !turning,
                  lineIndex: number === shown ? lineIndex : 0,
                  setLineIndex,
                })}
              </div>
            </section>
          );
        })}
      </div>

      {children}

      <nav className="chapter-nav" aria-label="Navigasi kegiatan">
        <button type="button" className="chapter-button" disabled={disabled || (shown === 1 && !(dialogueLength > 0 && lineIndex > 0))} onClick={() => move(-1)}>
          <span aria-hidden="true">‹</span> Kembali
        </button>
        {shown < total ? (
          <button type="button" className="chapter-button primary" disabled={disabled} onClick={() => move(1)}>
            <span>{dialoguePending ? "Lanjutkan Dialog" : (props.nextLabel?.(shown) ?? "Selanjutnya")}</span> <span aria-hidden="true">›</span>
          </button>
        ) : (
          <Link className="chapter-button primary" data-finish-next="" to={finish.to} onClick={leave(finish.to)}>
            {finish.label} <span aria-hidden="true">›</span>
          </Link>
        )}
      </nav>

      <GameDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        className="game-dialog chapter-dialog"
        labelledBy="chapter-settings-title"
      >
        <h2 id="chapter-settings-title">Misi Dijeda</h2>
        <SettingList />
        <form method="dialog">
          <button className="game-button">Lanjutkan Misi</button>
        </form>
        <Link to="/petualangan" className="game-button neutral" onClick={leave("/petualangan")}>
          Kembali ke Peta Petualangan
        </Link>
      </GameDialog>

      <GameDialog
        open={requirement !== null}
        onClose={() => setRequirement(null)}
        className="game-dialog chapter-dialog"
        labelledBy="chapter-requirement-title"
        describedBy="chapter-requirement-message"
      >
        <h2 id="chapter-requirement-title">Selesaikan kegiatan dulu</h2>
        <p id="chapter-requirement-message">{requirement}</p>
        <form method="dialog">
          <button className="chapter-button primary" autoFocus>
            Mengerti
          </button>
        </form>
      </GameDialog>
    </main>
  );
}
