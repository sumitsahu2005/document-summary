"use client";

import Tesseract from "tesseract.js";

export async function extractTextFromImage(file: File): Promise<string> {
  const { data } = await Tesseract.recognize(file, "eng", { logger: () => {} });
  return data.text || "";
}