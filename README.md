# Grimoire (Lexical)

A single-page document editor built on **Lexical**.

## Requirements
- Node.js 20+ recommended
- npm / pnpm / yarn

## Run locally
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Features
- Rich text editing (headings, lists, quotes, links, inline code)
- Markdown shortcuts (via Lexical markdown transformers)
- Font family and font size controls (applied via Lexical selection styling)
- Settings menu: print, download JSON, download HTML, theme toggle, new blank doc
- Local autosave (browser `localStorage`)
- Rename document by double-clicking the document title in the navbar

## Notes
- All data is stored locally in the browser; there is no server-side persistence.
- Printing hides the top navbar automatically.

## Project structure
- `src/app` – Next.js App Router entry
- `src/components/editor` – Grimoire editor UI + Lexical plugins
- `src/lib` – storage/theme/download helpers
