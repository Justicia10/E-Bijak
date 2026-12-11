import { describe, expect, it } from "vitest";
import { matchingKeys, chapterOne } from "../data/chapterOne";
import { chapterThree } from "../data/chapterThree";
import { chapterTwo, sentenceText } from "../data/chapterTwo";
import { quiz } from "../data/quiz";
import { matchPicture, navigateChapterOne, predict } from "./chapterOneLogic";
import { activitiesComplete, finishReading, highlight, matchPair, navigateChapterTwo, saveCheckpoint } from "./chapterTwoLogic";
import { caseDone, chooseAction, navigateChapterThree, saveReason } from "./chapterThreeLogic";
import { passed, resetQuiz, retryWrong, scoreAnswers, submitQuiz, unanswered, wrongIndexes } from "./quizLogic";
import { newStudent } from "./storage";

const fresh = () => newStudent("Uji", "5A");

describe("Bab 1", () => {
  it("tidak bisa melompat tahap dan butuh tebakan", () => {
    const state = fresh().chapterOne;
    expect(navigateChapterOne(state, 3).ok).toBe(false);
    const atThree = { ...state, scene: 3, unlockedScene: 3 };
    expect(navigateChapterOne(atThree, 4).ok).toBe(false);
    const predicted = predict(atThree, "Sampah dipilah");
    expect(predicted.ok && predicted.state.prediction).toBe("Sampah dipilah");
  });

  it("memasangkan kata dan gambar", () => {
    const state = { ...fresh().chapterOne, scene: 7, unlockedScene: 7 };
    const picture = matchingKeys[0];
    const word = chapterOne.matching[picture].word;
    expect(matchPicture(state, word, picture).correct).toBe(true);
    expect(matchPicture(state, "bukan-kata", picture).correct).toBe(false);
  });
});

describe("Bab 2", () => {
  it("bacaan, bukti, dan pasangan harus lengkap", () => {
    let state = { ...fresh().chapterTwo, scene: 2, unlockedScene: 2 };
    expect(navigateChapterTwo(state, 3, "tebakan").ok).toBe(false);
    const saved = saveCheckpoint(state, 1, "Mereka memakai sarung tangan");
    if (!saved.ok) throw new Error(saved.error);
    state = { ...saved.state, scene: 3, unlockedScene: 3 };
    expect(navigateChapterTwo(state, 4, "tebakan").ok).toBe(false);
    const second = saveCheckpoint(state, 2, "Mereka membuat poster");
    if (!second.ok) throw new Error(second.error);
    const toThird = navigateChapterTwo(second.state, 4, "tebakan");
    if (!toThird.ok) throw new Error(toThird.error);
    state = toThird.state;
    expect(state.scene).toBe(4);
    const read = finishReading(state);
    expect(read.ok).toBe(true);

    state = { ...state, scene: 7, readingComplete: true };
    expect(highlight(state, "explicit", "p1a").correct).toBe(false);
    state = highlight(state, "explicit", "p2b").state;
    state = highlight(state, "implicit", "p4b").state;

    state = { ...state, scene: 8 };
    expect(matchPair(state, "bau", "label").correct).toBe(false);
    for (const key of ["bau", "label", "b3"]) state = matchPair(state, key, key).state;
    state = { ...state, infographicSeen: true, verification: { status: "confirmed", explanation: "" } };
    expect(activitiesComplete(state, "tebakan")).toBe(true);
    expect(activitiesComplete(state, null)).toBe(false);
  });
});

describe("isi bacaan", () => {
  it("cerpen Bab 2 memakai tiga segmen dan semua kunci bukti ada di cerita", () => {
    expect(chapterTwo.segmentCount).toBe(3);
    for (const evidence of Object.values(chapterTwo.evidence)) {
      for (const id of evidence.valid) expect(sentenceText(id)).not.toBe("");
    }
    for (const scenario of chapterThree.scenarios) {
      for (const id of scenario.evidence) expect(sentenceText(id)).not.toBe("");
    }
  });

  it("teks pemantik Bab 1 punya kata glosarium dan titik pindah halaman yang sah", () => {
    const { paragraphs, pageBreak } = chapterOne.reading;
    const words = paragraphs.flat().flatMap((segment) => (segment.word ? [segment.word] : []));
    for (const word of words) expect(chapterOne.glossary[word]).toBeDefined();
    expect(words).toContain("pemilahan");
    expect(pageBreak.paragraph).toBeLessThan(paragraphs.length);
    expect(pageBreak.segment).toBeGreaterThan(0);
    expect(pageBreak.segment).toBeLessThan(paragraphs[pageBreak.paragraph].length);
  });
});

describe("Bab 3", () => {
  it("kasus selesai jika aksi tepat dipilih dan alasan disimpan", () => {
    const scenario = chapterThree.scenarios[0];
    const wrong = scenario.actions.find((action) => action.impact === "polluted")!;
    const right = scenario.actions.find((action) => action.impact === "clean")!;
    let state = { ...fresh().chapterThree, scene: 2, unlockedScene: 2 };

    state = chooseAction(state, scenario.id, wrong.id);
    expect(state.cases[scenario.id].solved).toBe(false);
    expect(saveReason(state, scenario.id, "alasan").ok).toBe(false);
    expect(navigateChapterThree(state, 3).ok).toBe(false);

    state = chooseAction(state, scenario.id, right.id);
    expect(saveReason(state, scenario.id, "   ").ok).toBe(false);
    const reasoned = saveReason(state, scenario.id, scenario.reasons[0]);
    if (!reasoned.ok) throw new Error(reasoned.error);
    expect(caseDone(reasoned.state.cases[scenario.id])).toBe(true);
    expect(navigateChapterThree(reasoned.state, 3).ok).toBe(true);
  });

  it("dinyatakan selesai setelah tiga kasus", () => {
    let state = { ...fresh().chapterThree, scene: 4, unlockedScene: 4 };
    for (const scenario of chapterThree.scenarios) {
      state = chooseAction(state, scenario.id, scenario.actions.find((action) => action.impact === "clean")!.id);
      const saved = saveReason(state, scenario.id, scenario.reasons[0]);
      if (saved.ok) state = saved.state;
    }
    const result = navigateChapterThree(state, 5);
    expect(result.ok && result.state.completed).toBe(true);
  });
});

describe("Bab 4 kuis", () => {
  const allCorrect = Object.fromEntries(quiz.questions.map((question) => [question.id, question.answer]));

  it("ada 10 soal dan semua kunci ada di pilihan", () => {
    expect(quiz.questions).toHaveLength(10);
    for (const question of quiz.questions) {
      expect(question.options.map((option) => option.id)).toContain(question.answer);
      expect(question.hint.length).toBeGreaterThan(10);
    }
  });

  it("memperbaiki soal keliru tanpa menghapus jawaban yang benar", () => {
    const wrong = { ...allCorrect, q2: "a", q5: "a" };
    expect(wrongIndexes(wrong)).toEqual([1, 4]);
    const submitted = submitQuiz({ answers: wrong, score: null, bestScore: null, attempts: 0, locked: [], version: quiz.version });
    const fixing = retryWrong(submitted);
    expect(fixing.score).toBeNull();
    expect(fixing.locked).toHaveLength(8);
    expect(fixing.locked).not.toContain("q2");
    expect(fixing.answers.q1).toBe(allCorrect.q1);
    expect(fixing.answers.q2).toBeUndefined();
    const fixed = submitQuiz({ ...fixing, answers: { ...fixing.answers, q2: allCorrect.q2, q5: allCorrect.q5 } });
    expect(fixed.score).toBe(100);
    expect(resetQuiz(fixed).locked).toEqual([]);
  });

  it("menghitung skor otomatis dan batas lulus 75", () => {
    expect(scoreAnswers(allCorrect)).toBe(100);
    const threeWrong = { ...allCorrect, q1: "x", q2: "x", q3: "x" };
    expect(scoreAnswers(threeWrong)).toBe(70);
    expect(passed(70)).toBe(false);
    expect(passed(75)).toBe(true);
    expect(passed(null)).toBe(false);
  });

  it("mendeteksi soal yang belum dijawab dan menyimpan skor terbaik", () => {
    expect(unanswered({ q1: "a" })).toHaveLength(9);
    const state = submitQuiz({ answers: allCorrect, score: null, bestScore: null, attempts: 0, locked: [], version: quiz.version });
    expect(state).toMatchObject({ score: 100, bestScore: 100, attempts: 1 });
    const retried = submitQuiz({ ...resetQuiz(state), answers: { q1: "a" } });
    expect(retried.bestScore).toBe(100);
    expect(retried.score).toBeLessThan(75);
  });
});
