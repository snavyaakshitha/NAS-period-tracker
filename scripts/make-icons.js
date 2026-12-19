// Renders the "m" app icons with Playwright (Chromium). Run: node scripts/make-icons.js
const { chromium } = require('playwright');
const out = require('path').join(__dirname, '../public/icons/');
// The "m" from MonogramTile (40-unit box), on a full-bleed berry square with a soft glow. iOS rounds the corners itself.
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">
<defs><radialGradient id="g" cx="0.3" cy="0.2" r="0.9"><stop offset="0" stop-color="#A8345A"/><stop offset="1" stop-color="#7A1D3B"/></radialGradient></defs>
<rect width="40" height="40" fill="url(#g)"/>
<g transform="translate(${20 - 20 * pad} ${20 - 20 * pad}) scale(${pad})">
<path d="M10.5 28V18.2c0-2.6 1.7-4.2 3.9-4.2s3.6 1.6 3.6 4.2V28M18 18.2c0-2.6 1.7-4.2 3.9-4.2s3.6 1.6 3.6 4.2V25c0 1.8.9 3 2.6 3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(0.5 -1)"/>
<circle cx="31.2" cy="27" r="1.6" fill="#9DBE5C"/></g></svg>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [name, size, pad] of [['apple-touch-icon.png', 180, 1.25], ['icon-192.png', 192, 1.25], ['icon-512.png', 512, 1.25], ['maskable-512.png', 512, 0.95]]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0">${svg(pad)}</body></html>`);
    await p.screenshot({ path: out + name, clip: { x: 0, y: 0, width: size, height: size } });
  }
  await b.close();
})();
