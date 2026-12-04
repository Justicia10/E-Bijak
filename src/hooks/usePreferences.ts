import { useEffect, useState } from "react";
import { motionEnabled, onPreferencesChange, preferences, type Preferences } from "../lib/scene";

/** Membaca pengaturan dan ikut berubah ketika pengaturan diganti dari halaman mana pun. */
export function usePreferences(): Preferences & { motion: boolean } {
  const [, setVersion] = useState(0);
  useEffect(() => onPreferencesChange(() => setVersion((value) => value + 1)), []);
  return { ...preferences, motion: motionEnabled() };
}
