"use client";

import * as pdfjs from "pdfjs-dist";

if (typeof window !== "undefined") {
  // @ts-ignore
  (pdfjs as any).GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = (pdfjs as any).getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const out: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const tc: any = await page.getTextContent();
    const lines = groupIntoLines(tc.items as any[]);
    out.push(`--- Page ${pageNum} ---\n` + lines.join("\n"));
  }
  return out.join("\n\n");
}

function groupIntoLines(items: any[]): string[] {
  const rows: { y: number; text: string }[] = [];
  const tolerance = 4;

  for (const it of items) {
    if (!it || typeof it !== "object") continue;
    const t = (it as any).transform;
    const str = (it as any).str;
    if (!t || typeof str !== "string") continue;
    const y = t[5] as number;
    const row = rows.find((r) => Math.abs(r.y - y) <= tolerance);
    if (row) row.text += (row.text ? " " : "") + str;
    else rows.push({ y, text: str });
  }

  rows.sort((a, b) => b.y - a.y);
  return rows.map((r) => r.text.trim());
}