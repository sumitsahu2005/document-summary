# Social Media Content Analyzer (Next.js + TypeScript)

Upload **PDFs** or **images** (scans/screenshots). The app extracts text client‑side and suggests quick engagement improvements.

## Tech
- **Next.js 14 + TypeScript** (Vercel-ready)
- **pdf.js** for PDF text extraction (using CDN worker)
- **Tesseract.js** for in-browser OCR
- Zero server code: everything runs in the browser; your files never leave the device.

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Vercel
1. Push to a GitHub repo.
2. Import the repo in Vercel → Framework: **Next.js**.
3. No extra config needed. Build command: `next build`, Output: `.next`.

## Notes
- Accepts `application/pdf` and `image/*`.
- Shows loading states and basic errors per-file.
- Text analysis provides heuristic suggestions: hashtags, mentions, CTA, link count, emojis, length, and reading-time.

## Approach (≤200 words)
The app processes files fully client‑side to simplify Vercel deployment and avoid server cold‑starts. PDFs are parsed with `pdf.js`; a small line‑grouping heuristic attempts to preserve layout by clustering text fragments that share similar Y‑coordinates. Images use `tesseract.js` (WASM) for OCR. Both paths return plain text that flows into a tiny heuristic analyzer computing counts (words, hashtags, mentions, links, emojis) and estimating reading time. Suggestions are rule‑based to keep the app fast, predictable, and cost‑free (no external APIs). UI uses `react-dropzone` for drag‑and‑drop, with clear loading states, file list, and per‑document analysis cards. Styling is lightweight CSS for minimal bundle size and instant loads.
