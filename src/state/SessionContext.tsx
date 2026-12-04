import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { passed } from "./quizLogic";
import { loadState, newStudent, saveState, studentId } from "./storage";
import type { PersistedState, StudentRecord } from "./types";

interface SessionValue {
  student: StudentRecord | null;
  /** false jika browser menolak penyimpanan; progres hanya bertahan selama halaman terbuka. */
  storageAvailable: boolean;
  start(nama: string, kelas: string): void;
  update(change: (student: StudentRecord) => StudentRecord): void;
  exit(): void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStorageAvailable(saveState(state));
  }, [state]);

  const start = useCallback((nama: string, kelas: string) => {
    setState((current) => {
      const id = studentId(nama, kelas);
      const existing = current.students[id];
      return {
        ...current,
        activeId: id,
        students: { ...current.students, [id]: existing ?? newStudent(nama, kelas) },
      };
    });
  }, []);

  const update = useCallback((change: (student: StudentRecord) => StudentRecord) => {
    setState((current) => {
      const id = current.activeId;
      const student = id ? current.students[id] : undefined;
      if (!id || !student) return current;
      const next = change(student);
      if (next === student) return current;
      return { ...current, students: { ...current.students, [id]: { ...next, updatedAt: new Date().toISOString() } } };
    });
  }, []);

  const exit = useCallback(() => setState((current) => ({ ...current, activeId: null })), []);

  const value = useMemo<SessionValue>(
    () => ({
      student: state.activeId ? (state.students[state.activeId] ?? null) : null,
      storageAvailable,
      start,
      update,
      exit,
    }),
    [state, storageAvailable, start, update, exit],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession harus dipakai di dalam SessionProvider.");
  return value;
}

/** Status selesai tiap misi pada peta. Bab 4 selesai setelah kuis lulus dan jurnal refleksi disimpan. */
// eslint-disable-next-line react-refresh/only-export-components
export function missionStatus(student: StudentRecord | null): Record<string, boolean> {
  return {
    "amati-prediksi": Boolean(student?.chapterOne.completed),
    "eksplorasi-bacaan": Boolean(student?.chapterTwo.completed),
    "pilih-aksimu": Boolean(student?.chapterThree.completed),
    "evaluasi-refleksi": Boolean(student && passed(student.quiz.bestScore) && student.reflection.savedAt),
  };
}
