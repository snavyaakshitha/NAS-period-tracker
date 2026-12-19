// Copies PDF.js into public/vendor/pdfjs so the web app can read Health's Cycle Summary PDF.
// It is loaded only when someone chooses a PDF. Run before `expo export` (the deploy workflow does).
const fs = require('fs');
const path = require('path');
const from = path.join(__dirname, '..', 'node_modules', 'pdfjs-dist', 'legacy', 'build');
const to = path.join(__dirname, '..', 'public', 'vendor', 'pdfjs');
fs.mkdirSync(to, { recursive: true });
for (const f of ['pdf.min.mjs', 'pdf.worker.min.mjs']) fs.copyFileSync(path.join(from, f), path.join(to, f));
console.log('PDF.js copied to public/vendor/pdfjs');
