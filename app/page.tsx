"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { extractTextFromPDF } from "@/lib/pdf";
import { extractTextFromImage } from "@/lib/ocr";
import { analyzeText } from "@/lib/analyzer";
import clsx from "clsx";

type FileResult = {
  name: string;
  type: string;
  size: number;
  text: string;
  analysis: ReturnType<typeof analyzeText>;
  error?: string;
};

export default function Page() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<FileResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    setGlobalError(null);
    setFiles((prev) => [...prev, ...accepted]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif", ".tiff"]
    },
    multiple: true
  });

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const processFiles = async () => {
    if (!files.length) return;
    setIsProcessing(true);
    setGlobalError(null);
    const out: FileResult[] = [];

    for (const f of files) {
      try {
        let text = "";
        if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) {
          text = await extractTextFromPDF(f);
        } else if (f.type.startsWith("image/")) {
          text = await extractTextFromImage(f);
        } else {
          throw new Error("Unsupported file type.");
        }
        const analysis = analyzeText(text);
        out.push({ name: f.name, type: f.type || "unknown", size: f.size, text, analysis });
      } catch (err: any) {
        out.push({
          name: f.name,
          type: f.type || "unknown",
          size: f.size,
          text: "",
          analysis: analyzeText(""),
          error: err?.message ?? "Failed to process file"
        });
      }
    }

    setResults(out);
    setIsProcessing(false);
  };

  const totalWords = useMemo(
    () => results.reduce((n, r) => n + r.analysis.metrics.wordCount, 0),
    [results]
  );

  return (
    <main className="container">
      <div className="header">
        <div>
          <div className="badge">Vercel-ready · TypeScript · Client-only parsing</div>
          <h1 className="h1">Social Media Content Analyzer</h1>
          <div className="sub">Upload PDFs or images; we extract the text and suggest quick engagement improvements.</div>
        </div>
        <a className="kbd" href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
      </div>

      <div className="cards">
        <section className="card">
          <h2 className="cardTitle">1) Upload files</h2>
          <div
            {...getRootProps({
              className: clsx("dropzone", isDragActive && "ring-2"),
              style: isDragActive ? { borderColor: "var(--brand)" } : {}
            })}
          >
            <input {...getInputProps()} />
            {isDragActive ? (
              <p>Drop them here…</p>
            ) : (
              <p className="dropLabel"><strong>Drag & drop</strong> PDFs or images here, or click to browse.</p>
            )}
          </div>

          {!!files.length && (
            <div className="fileList">
              {files.map((f, i) => (
                <div key={i} className="fileItem">
                  <span>{f.name} · {(f.size/1024).toFixed(1)} KB</span>
                  <button className="btn" onClick={() => removeFile(i)}>Remove</button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button className="btn" onClick={processFiles} disabled={!files.length || isProcessing}>
              {isProcessing ? "Processing…" : "Extract & Analyze"}
            </button>
            <button className="btn" onClick={() => { setFiles([]); setResults([]); }} disabled={isProcessing}>Reset</button>
          </div>

          {globalError && <p style={{ color: "#ff9aa2" }}>{globalError}</p>}
        </section>

        <section className="card">
          <h2 className="cardTitle">2) Summary</h2>
          <div className="metrics">
            <div className="metric">Files: <strong style={{ color: "#fff" }}>{files.length}</strong></div>
            <div className="metric">Total words: <strong style={{ color: "#fff" }}>{totalWords}</strong></div>
            <div className="metric">Status: <strong style={{ color: "#fff" }}>{isProcessing ? "Working…" : "Idle"}</strong></div>
            <div className="metric">Tip: <strong style={{ color: "#fff" }}>Use clear photos for better OCR</strong></div>
          </div>
        </section>
      </div>

      {results.map((r, idx) => (
        <section className="card" key={idx}>
          <h3 className="cardTitle">{r.name}</h3>
          {r.error ? (
            <p style={{ color: "#ffb3c1" }}>Error: {r.error}</p>
          ) : (
            <>
              <textarea readOnly className="textarea" value={r.text} />
              <div className="metrics">
                <div className="metric">Words: <strong style={{ color: "#fff" }}>{r.analysis.metrics.wordCount}</strong></div>
                <div className="metric">Hashtags: <strong style={{ color: "#fff" }}>{r.analysis.metrics.hashtags}</strong></div>
                <div className="metric">Mentions: <strong style={{ color: "#fff" }}>{r.analysis.metrics.mentions}</strong></div>
                <div className="metric">Links: <strong style={{ color: "#fff" }}>{r.analysis.metrics.links}</strong></div>
                <div className="metric">Emojis: <strong style={{ color: "#fff" }}>{r.analysis.metrics.emojis}</strong></div>
                <div className="metric">Estimated read: <strong style={{ color: "#fff" }}>{r.analysis.metrics.readingTimeMin} min</strong></div>
              </div>
              <div className="suggestions">
                {r.analysis.suggestions.map((s, i) => (
                  <div className="suggestion" key={i}>• {s}</div>
                ))}
              </div>
            </>
          )}
        </section>
      ))}

      <footer style={{ marginTop: 24, color: "var(--muted)", fontSize: 12 }}>
        Built with client-side PDF.js and Tesseract.js. No data leaves your browser.
      </footer>
    </main>
  );
}