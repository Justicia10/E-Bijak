import { chapterThree } from "../data/chapterThree";
import type { Result } from "./chapterOneLogic";
import type { CaseResult, ChapterThreeState } from "./types";

const fail = <T>(error: string): Result<T> => ({ ok: false, error });
const stageCount = chapterThree.stages.length;

/** Kasus dianggap selesai jika aksi terbaik sudah dipilih dan alasan sudah ditulis. */
export function caseDone(result: CaseResult | undefined): boolean {
  return Boolean(result?.solved && result.reason.trim());
}

/** Tahap 2–4 adalah kasus 1–3. */
export function scenarioForScene(scene: number) {
  return scene >= 2 && scene <= 4 ? chapterThree.scenarios[scene - 2] : undefined;
}

export function chooseAction(state: ChapterThreeState, caseId: string, actionId: string): ChapterThreeState {
  const scenario = chapterThree.scenarios.find((item) => item.id === caseId);
  const action = scenario?.actions.find((item) => item.id === actionId);
  if (!scenario || !action) return state;
  const previous = state.cases[caseId] ?? { action: "", solved: false, reason: "", tries: 0 };
  return {
    ...state,
    cases: {
      ...state.cases,
      [caseId]: {
        ...previous,
        action: actionId,
        solved: previous.solved || action.impact === "clean",
        tries: previous.tries + 1,
      },
    },
  };
}

export function saveReason(state: ChapterThreeState, caseId: string, reason: string): Result<ChapterThreeState> {
  const previous = state.cases[caseId];
  if (!previous?.solved) return fail("Pilih aksi yang paling tepat dulu.");
  const clean = reason.trim().slice(0, 300);
  if (!clean) return fail("Pilih atau tulis alasanmu dulu.");
  return { ok: true, state: { ...state, cases: { ...state.cases, [caseId]: { ...previous, reason: clean } } } };
}

export function navigateChapterThree(state: ChapterThreeState, scene: number): Result<ChapterThreeState> {
  if (scene < 1 || scene > stageCount) return fail("Tahap tidak ditemukan.");
  if (scene > state.unlockedScene && scene !== state.scene + 1) return fail("Buka kegiatan secara berurutan.");
  if (scene > state.scene) {
    for (let step = state.scene; step < scene; step++) {
      const scenario = scenarioForScene(step);
      if (!scenario) continue;
      const result = state.cases[scenario.id];
      if (!result?.solved) return fail("Pilih aksi yang paling tepat untuk kasus ini dulu.");
      if (!result.reason.trim()) return fail("Simpan alasanmu berdasarkan bacaan dulu.");
    }
  }
  const completed = state.completed || (scene === stageCount && chapterThree.scenarios.every((item) => caseDone(state.cases[item.id])));
  return { ok: true, state: { ...state, scene, unlockedScene: Math.max(state.unlockedScene, scene), completed } };
}
