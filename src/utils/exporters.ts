import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import type { DiagramStateDto } from "@/types/diagram";

export async function exportPNG(el: HTMLElement, dpi = 192) {
  const scale = (dpi / 96) * window.devicePixelRatio;
  const dataUrl = await toPng(el, {
    pixelRatio: scale,
    backgroundColor: "#0b1220",
    quality: 1,
  });

  // Web-based download
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `circuit-diagram-${new Date().toISOString().split('T')[0]}.png`;
  a.click();
}

export async function exportPDF(el: HTMLElement, dpi = 192) {
  const scale = (dpi / 96) * window.devicePixelRatio;
  const dataUrl = await toPng(el, {
    pixelRatio: scale,
    backgroundColor: "#0b1220",
  });
  const img = new Image();
  await new Promise((res) => {
    img.onload = res;
    img.src = dataUrl;
  });
  const pdf = new jsPDF({ orientation: img.width > img.height ? "l" : "p", unit: "pt", format: [img.width, img.height] });
  pdf.addImage(dataUrl, "PNG", 0, 0, img.width, img.height);

  // Web-based download
  pdf.save(`circuit-diagram-${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function saveProject(dto: DiagramStateDto) {
  const json = JSON.stringify(dto, null, 2);
  // Web-based download
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `circuit-project-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function loadProject(): Promise<DiagramStateDto | null> {
  // Web-based file picker
  return new Promise((resolve) => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json";
    inp.onchange = async () => {
      const file = inp.files?.[0];
      if (!file) return resolve(null);
      const text = await file.text();
      resolve(JSON.parse(text));
    };
    inp.click();
  });
}
