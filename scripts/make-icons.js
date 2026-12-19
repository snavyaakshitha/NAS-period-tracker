// Renders the app icon set from SVG using Playwright (Chromium). Run: node scripts/make-icons.js
const { chromium } = require('playwright');
const path = require('path');

const berry = (leafColor = '#7C9E5A') => `
  <g>
    <ellipse cx="512" cy="905" rx="250" ry="34" fill="#4B3A32" opacity="0.12"/>
    <path d="M512 880 C300 790 232 600 262 470 C292 350 400 318 512 352 C624 318 732 350 762 470 C792 600 724 790 512 880 Z" fill="#E85D75" stroke="#4B3A32" stroke-width="22" stroke-linejoin="round"/>
    <path d="M330 440 C350 380 410 360 450 372" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round" fill="none" opacity="0.45"/>
    ${[[400,520],[512,500],[624,520],[350,620],[455,610],[569,610],[674,620],[420,720],[512,705],[604,720],[512,800]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="17" fill="#FFF7EA" transform="rotate(${x<512?-14:x>512?14:0} ${x} ${y})"/>`).join('')}
    <path d="M512 366 C440 330 360 340 330 392 C400 380 460 390 512 366 Z" fill="${leafColor}" stroke="#4B3A32" stroke-width="16" stroke-linejoin="round"/>
    <path d="M512 366 C584 330 664 340 694 392 C624 380 564 390 512 366 Z" fill="${leafColor}" stroke="#4B3A32" stroke-width="16" stroke-linejoin="round"/>
    <path d="M512 366 C470 300 480 250 512 214 C544 250 554 300 512 366 Z" fill="#A8C686" stroke="#4B3A32" stroke-width="16" stroke-linejoin="round"/>
    <path d="M512 214 C520 180 540 160 566 150" stroke="#4B3A32" stroke-width="18" stroke-linecap="round" fill="none"/>
  </g>`;

const bg = `<defs><radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#FFFBF2"/><stop offset="1" stop-color="#F4DFBC"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#g)"/><circle cx="170" cy="170" r="210" fill="#A8C686" opacity="0.28"/><circle cx="880" cy="900" r="240" fill="#E85D75" opacity="0.14"/>`;
const svgs = {
  'icon.png': { size: 1024, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${bg}${berry()}</svg>` },
  'splash-icon.png': { size: 1024, transparent: true, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${berry()}</svg>` },
  // Android adaptive icon: keep the art inside the central safe zone (scale 0.7).
  'android-icon-foreground.png': { size: 1024, transparent: true, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><g transform="translate(154 140) scale(0.7)">${berry()}</g></svg>` },
  'android-icon-background.png': { size: 1024, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${bg}</svg>` },
  'android-icon-monochrome.png': { size: 1024, transparent: true, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><g transform="translate(154 140) scale(0.7)" style="filter:grayscale(1) contrast(5) brightness(0.2)">${berry('#555')}</g></svg>` },
  'favicon.png': { size: 128, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${bg}${berry()}</svg>` },
};

(async () => {
  const b = await chromium.launch();
  const out = path.join(__dirname, '..', 'assets');
  for (const [name, d] of Object.entries(svgs)) {
    const p = await b.newPage({ viewport: { width: d.size, height: d.size } });
    await p.setContent(`<html><body style="margin:0;background:transparent"><div style="width:${d.size}px;height:${d.size}px">${d.svg.replace('<svg ', `<svg width="${d.size}" height="${d.size}" `)}</div></body></html>`);
    await p.screenshot({ path: path.join(out, name), omitBackground: !!d.transparent, clip: { x: 0, y: 0, width: d.size, height: d.size } });
    await p.close();
  }
  await b.close();
  console.log('icons written');
})();
