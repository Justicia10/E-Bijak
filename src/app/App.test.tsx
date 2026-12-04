import { fireEvent, render, screen } from "@testing-library/react";
import { HashRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { SessionProvider } from "../state/SessionContext";
import { STORAGE_KEY } from "../state/storage";
import { App } from "./App";

function renderApp(hash = "#/") {
  window.location.hash = hash;
  return render(
    <HashRouter>
      <SessionProvider>
        <App />
      </SessionProvider>
    </HashRouter>,
  );
}

describe("aplikasi", () => {
  it("halaman awal meminta nama dan kelas", () => {
    renderApp();
    fireEvent.click(screen.getAllByRole("button", { name: /mulai/i })[0]);
    expect(screen.getByText("Tulis namamu terlebih dahulu.")).toBeInTheDocument();
  });

  it("halaman bab tanpa siswa aktif kembali ke halaman awal", () => {
    renderApp("#/petualangan/misi/pilih-aksimu");
    expect(window.location.hash).toBe("#/");
  });

  it("jurnal tertutup sebelum lulus kuis", () => {
    const now = new Date().toISOString();
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, activeId: "uji|5a", students: { "uji|5a": { nama: "Uji", kelas: "5A", createdAt: now, updatedAt: now } } }),
    );
    renderApp("#/petualangan/refleksi");
    expect(window.location.hash).toBe("#/petualangan/misi/evaluasi-refleksi");
    expect(screen.getByRole("heading", { name: "Kuis Petualangan" })).toBeInTheDocument();
  });
});
