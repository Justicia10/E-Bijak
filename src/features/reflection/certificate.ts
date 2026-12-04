import { asset } from "../../lib/asset";

export interface CertificateData {
  nama: string;
  kelas: string;
  score: number;
  promises: string[];
  date: string;
}

export const certificateTitle = "Sertifikat Aku Anak BIJAK";

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

/** Memuat gambar lokal menjadi data URL PNG supaya bisa ditempel ke PDF. Gagal dengan tenang bila gambar tidak ada. */
async function loadImage(path: string): Promise<{ data: string; ratio: number } | null> {
  try {
    const image = new Image();
    image.src = asset(path);
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(image, 0, 0);
    return { data: canvas.toDataURL("image/png"), ratio: image.naturalHeight / image.naturalWidth };
  } catch {
    return null;
  }
}

/** Membuat sertifikat PDF (A4 mendatar) di browser lalu mengunduhnya. Tidak ada data yang dikirim ke server. */
export async function downloadCertificate(data: CertificateData): Promise<void> {
  const [{ jsPDF }, badge] = await Promise.all([import("jspdf"), loadImage("assets/chapter-2/achievements/badge.png")]);
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const center = width / 2;

  pdf.setFillColor(255, 249, 227);
  pdf.rect(0, 0, width, height, "F");
  pdf.setDrawColor(40, 88, 61);
  pdf.setLineWidth(2.2);
  pdf.roundedRect(9, 9, width - 18, height - 18, 6, 6);
  pdf.setDrawColor(234, 196, 132);
  pdf.setLineWidth(0.8);
  pdf.roundedRect(14, 14, width - 28, height - 28, 4, 4);

  if (badge) {
    const badgeWidth = 30;
    pdf.addImage(badge.data, "PNG", center - badgeWidth / 2, 20, badgeWidth, badgeWidth * badge.ratio);
  }

  const top = badge ? 20 + 30 * badge.ratio + 10 : 34;
  pdf.setTextColor(40, 88, 61);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(28);
  pdf.text(certificateTitle, center, top, { align: "center" });

  pdf.setTextColor(65, 50, 24);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(13);
  pdf.text("Diberikan kepada", center, top + 11, { align: "center" });

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(26);
  pdf.text(data.nama, center, top + 24, { align: "center" });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(13);
  pdf.text(`Kelas ${data.kelas}  ·  Skor kuis ${data.score}`, center, top + 32, { align: "center" });
  pdf.text("telah menyelesaikan petualangan membaca E-BIJAK dan berjanji untuk:", center, top + 42, { align: "center" });

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  let line = top + 51;
  data.promises.forEach((promise, number) => {
    const wrapped = pdf.splitTextToSize(`${number + 1}. ${promise}`, width - 80) as string[];
    pdf.text(wrapped, center, line, { align: "center" });
    line += wrapped.length * 6 + 1;
  });

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.text(`E-BIJAK · Bahasa Indonesia Kelas V · ${data.date}`, center, height - 22, { align: "center" });

  const safeName = data.nama.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "siswa";
  pdf.save(`sertifikat-e-bijak-${safeName}.pdf`);
}
