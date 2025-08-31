'use client';

import Tesseract from "tesseract.js";

export async function extractTextFromImage(file: File): Promise<string> {
  const { data } = await Tesseract.recognize(file, "eng", {
    // You can show progress in console; UI has its own loading state
    logger: () => {}
  });
  return data.text || "";
}
