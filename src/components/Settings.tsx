import { usePreferences } from "../hooks/usePreferences";
import { playTone, prefersReducedMotion, savePreference, type Preferences } from "../lib/scene";
import { stopVoice } from "../lib/speech";

const labels: Record<keyof Preferences, string> = {
  music: "Musik dan suasana",
  effects: "Efek suara",
  voice: "Suara pemandu dan pelafalan",
  animation: "Animasi",
};

/** Daftar tombol pengaturan (Aktif/Mati), dipakai di peta dan di setiap bab. */
export function SettingList({ items = ["music", "effects", "voice", "animation"] }: { items?: (keyof Preferences)[] }) {
  const preferences = usePreferences();
  return (
    <div className="setting-list">
      {items.map((name) => {
        const enabled = name === "animation" ? preferences.motion : preferences[name];
        return (
          <button
            key={name}
            type="button"
            className="setting"
            aria-pressed={enabled}
            disabled={name === "animation" && prefersReducedMotion()}
            onClick={() => {
              savePreference(name, !preferences[name]);
              if (name === "voice" && preferences.voice) stopVoice();
              playTone();
            }}
          >
            <span>{labels[name]}</span>
            <span className="setting-state" aria-hidden="true">
              {enabled ? "Aktif" : "Mati"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Tombol ikon efek suara di bilah atas. */
export function EffectsButton({ simple = false }: { simple?: boolean }) {
  const preferences = usePreferences();
  return (
    <button
      type="button"
      className="icon-button"
      aria-label="Efek suara"
      aria-pressed={preferences.effects}
      title="Efek suara"
      onClick={() => {
        savePreference("effects", !preferences.effects);
        playTone();
      }}
    >
      {simple ? (
        <span aria-hidden="true">♪</span>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m11 5-5 4H3v6h3l5 4z" />
          <path className="muted" d="m16 9 5 6m0-6-5 6" />
          <path className="audible" d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />
        </svg>
      )}
    </button>
  );
}

export function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16m-11-7V4m6 11V9m-5 11v-6" />
    </svg>
  );
}
