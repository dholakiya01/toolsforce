# ToolsForce — Demo (3 tools)

A working slice of the ToolsForce architecture, implementing:

- **HTML Preview** — `/html/html-preview`
- **Image to Base64** — `/image/image-to-base64`
- **Base64 to Image** — `/image/base64-to-image`
- **QR Code Generator** — `/generator/qr-code-generator`
- **Barcode Generator** (CODE128, EAN-13, EAN-8, UPC, CODE39) — `/generator/barcode-generator`
- **Strong Password Generator** — `/generator/password-generator`
- **Bussiness Invoice Generator** — `/business/invoice-generator`
- **Text to Speech** — `/audio/text-to-speech`
- **Speech to Text** — `/audio/speech-to-text`
- **Json Formatter** — `/code/json-formatter`
- **JSON to TypeScript** — `/code/json-to-typescript`
- **JSON to MongoDB Schema** — `/code/json-to-mongodb-schema`
- **JSON to SQL** — `/code/json-to-sql`
- **Excel & CSV Chart Generator** — `/data/excel-chart-generator`

Everything follows the data-driven, reusable-component architecture agreed on earlier:
one `app/[category]/[tool]/page.jsx` template renders every tool, driven entirely by
`data/tools/*.json`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Add tool #4 (e.g. a JSON Formatter)

1. Add an entry to a `data/tools/*.json` file (or a new category file + one line in
   `constants/categories.js` and `lib/tools/registry.js` if it's a new category).
2. Build the engine component in `components/tools-registry/<slug>/<Name>Tool.jsx`.
3. Register it in `components/tools-registry/index.js`.

No route files, no layout changes, no SEO wiring — it's all derived from the data.

## Stack

- Next.js 15 (App Router, JS/JSX only)
- Tailwind CSS (custom token system — see `tailwind.config.js`)
- MUI installed and ready to use for richer widgets (dialogs, menus, etc.) as the
  catalog grows — the current 3 tools intentionally stay Tailwind-only for a lean demo.

## Design tokens

- Display font: Space Grotesk · Body: Inter · Mono (code/output): JetBrains Mono
- Accent: `#3448FF` (electric indigo) — a deliberate move away from the generic
  cream/terracotta and near-black/acid-green looks common in AI-generated UIs.
