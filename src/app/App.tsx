import { useEffect, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnswerBurst } from "../components/AnswerBurst";
import { ChapterOnePage } from "../features/chapter-one/ChapterOnePage";
import { ChapterThreePage } from "../features/chapter-three/ChapterThreePage";
import { ChapterTwoPage } from "../features/chapter-two/ChapterTwoPage";
import { InfoPage } from "../features/info/InfoPage";
import { LandingPage } from "../features/landing/LandingPage";
import { MapPage } from "../features/map/MapPage";
import { QuizPage } from "../features/quiz/QuizPage";
import { ReflectionPage } from "../features/reflection/ReflectionPage";
import { startMusic, stopMusic, unlockMusic } from "../lib/music";
import { stopVoice } from "../lib/speech";
import { usePreferences } from "../hooks/usePreferences";
import { useSession } from "../state/SessionContext";

/** Halaman petualangan memerlukan nama dan kelas. Tanpa itu, siswa diarahkan ke halaman awal. */
function RequireStudent({ children }: { children: ReactNode }) {
  const { student } = useSession();
  return student ? <>{children}</> : <Navigate to="/" replace />;
}

export function App() {
  const location = useLocation();
  const { storageAvailable } = useSession();

  const preferences = usePreferences();

  // Musik latar berjalan di semua halaman. Browser baru mengizinkan suara setelah klik atau tombol pertama.
  useEffect(() => {
    const unlock = () => unlockMusic();
    const visibility = () => (document.hidden ? stopMusic() : startMusic());
    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", visibility);
      stopMusic();
    };
  }, []);
  useEffect(() => {
    if (preferences.music) unlockMusic();
    else stopMusic();
  }, [preferences.music]);

  useEffect(() => {
    stopVoice();
    document.documentElement.dataset.page = location.pathname === "/" ? "landing" : "adventure";
  }, [location.pathname]);

  return (
    <>
      {storageAvailable ? null : (
        <p className="storage-notice" role="alert">
          Penyimpanan browser tidak tersedia. Kemajuan hanya bertahan selama halaman ini terbuka.
        </p>
      )}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/petualangan" element={<RequireStudent><MapPage /></RequireStudent>} />
        <Route path="/info/:tab?" element={<InfoPage />} />
        <Route path="/petualangan/misi/amati-prediksi" element={<RequireStudent><ChapterOnePage /></RequireStudent>} />
        <Route path="/petualangan/misi/eksplorasi-bacaan" element={<RequireStudent><ChapterTwoPage /></RequireStudent>} />
        <Route path="/petualangan/misi/pilih-aksimu" element={<RequireStudent><ChapterThreePage /></RequireStudent>} />
        <Route path="/petualangan/misi/evaluasi-refleksi" element={<RequireStudent><QuizPage /></RequireStudent>} />
        <Route path="/petualangan/refleksi" element={<RequireStudent><ReflectionPage /></RequireStudent>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AnswerBurst />
    </>
  );
}
