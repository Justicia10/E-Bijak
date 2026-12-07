import { useEffect, useRef, useState } from "react";
import { chapterOne } from "../../data/chapterOne";
import { asset } from "../../lib/asset";
import { startMusic, stopMusic } from "../../lib/music";
import { playTone } from "../../lib/scene";

const video = chapterOne.video;

interface StarterVideoProps {
  suspect: string | null;
  onSuspect: (id: string) => void;
  onEnded: () => void;
  onUnavailable: () => void;
}

/**
 * Video pemantik "Misteri Bau di Belakang Kantin".
 * Jeda 1 (detik ke-52): video berhenti dan siswa memilih tersangka sementara.
 * Jeda 2 (akhir video): sampul cerita dan ajakan menulis tebakan.
 */
export function StarterVideo({ suspect, onSuspect, onEnded, onUnavailable }: StarterVideoProps) {
  const player = useRef<HTMLVideoElement>(null);
  const [pause, setPause] = useState<"suspect" | "cover" | null>(null);
  const [failed, setFailed] = useState(false);

  // Musik latar berhenti selama video diputar, lalu menyala lagi.
  useEffect(() => () => startMusic(), []);

  function checkPause() {
    const element = player.current;
    if (!element || suspect || pause === "suspect") return;
    if (element.currentTime >= video.pauseAt) {
      element.pause();
      if (element.currentTime > video.pauseAt + 1) element.currentTime = video.pauseAt;
      setPause("suspect");
      playTone(523, 659);
    }
  }

  function choose(id: string) {
    onSuspect(id);
    setPause(null);
    playTone(659, 880);
    player.current?.play().catch(() => {});
  }

  if (!video.source || failed) {
    return (
      <div className="intro-media starter-video">
        <img src={asset(video.poster)} alt={video.alt} width={1280} height={720} />
        <p className="starter-video-error" role="status">Video belum bisa diputar di perangkat ini. Amati gambarnya, lalu lanjutkan.</p>
      </div>
    );
  }

  return (
    <div className="intro-media starter-video">
      <video
        ref={player}
        controls={pause === null}
        playsInline
        preload="metadata"
        poster={asset(video.poster)}
        aria-label={`Video pemantik: ${video.title}`}
        onPlay={() => {
          stopMusic();
          if (pause === "cover") setPause(null);
        }}
        onPause={() => startMusic()}
        onTimeUpdate={checkPause}
        onSeeked={checkPause}
        onEnded={() => {
          startMusic();
          setPause("cover");
          onEnded();
        }}
        onError={() => {
          setFailed(true);
          onUnavailable();
        }}
      >
        <source src={asset(video.source)} type="video/mp4" onError={() => { setFailed(true); onUnavailable(); }} />
        {video.captions ? <track kind="captions" src={asset(video.captions)} srcLang="id" label="Bahasa Indonesia" default /> : null}
      </video>

      {pause === "suspect" ? (
        <div className="starter-pause" role="dialog" aria-modal="false" aria-labelledby="suspect-title">
          <p className="starter-pause-tag">Jeda 1</p>
          <h3 id="suspect-title">{video.suspectPrompt}</h3>
          <div className="starter-suspects">
            {video.suspects.map((item) => (
              <button key={item.id} type="button" className="starter-suspect" onClick={() => choose(item.id)} autoFocus={item.id === video.suspects[0].id}>
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {pause === "cover" ? (
        <div className="starter-pause starter-cover" role="dialog" aria-modal="false" aria-labelledby="cover-title">
          <img src={asset(video.cover)} alt={video.coverAlt} />
          <div>
            <p className="starter-pause-tag">Jeda 2 · Sampul Cerita</p>
            <h3 id="cover-title">{video.title}</h3>
            <p>{video.coverText}</p>
            <button
              type="button"
              className="chapter-button small"
              onClick={() => {
                setPause(null);
                const element = player.current;
                if (element) {
                  element.currentTime = 0;
                  element.play().catch(() => {});
                }
              }}
            >
              ↺ Tonton Lagi
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
