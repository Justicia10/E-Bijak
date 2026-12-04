import { describe, expect, it } from "vitest";
import { STORAGE_KEY, SCHEMA_VERSION, newStudent, parseState, studentId } from "./storage";

describe("penyimpanan lokal", () => {
  it("nama dan kelas yang sama membuka progres yang sama", () => {
    expect(studentId("  Siti  Aminah ", "5A")).toBe(studentId("siti aminah", "5a"));
  });

  it("data rusak tidak membuat aplikasi macet", () => {
    expect(parseState("{bukan json").students).toEqual({});
    expect(parseState(JSON.stringify({ schemaVersion: 99, students: {} })).activeId).toBeNull();
    expect(parseState(null).schemaVersion).toBe(SCHEMA_VERSION);
  });

  it("melengkapi data lama yang tidak lengkap", () => {
    const raw = JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      activeId: "siti|5a",
      students: { "siti|5a": { nama: "Siti", kelas: "5A", chapterOne: { scene: 4 } }, rusak: 3 },
    });
    const state = parseState(raw);
    expect(Object.keys(state.students)).toEqual(["siti|5a"]);
    expect(state.activeId).toBe("siti|5a");
    expect(state.students["siti|5a"].chapterOne.scene).toBe(4);
    expect(state.students["siti|5a"].quiz).toEqual(newStudent("Siti", "5A").quiz);
  });

  it("memakai satu kunci dengan namespace", () => {
    expect(STORAGE_KEY).toMatch(/^ebijak:/);
  });
});
