// Renders the iPhone launch screens (run after make-icons.js). Run: node scripts/make-splash.js
const { chromium } = require('playwright');
const fs = require('fs');
const out = require('path').join(__dirname, '../public/') + 'splash/';
const font = fs.readFileSync(require('path').join(__dirname, '../public/') + 'fonts/' + fs.readdirSync(require('path').join(__dirname, '../public/') + 'fonts').find((f) => /600-?italic|Italic/i.test(f))).toString('base64');
const icon = fs.readFileSync(require('path').join(__dirname, '../public/') + 'icons/icon-512.png').toString('base64');
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(out)) {
    const [w, h] = f.match(/(\d+)x(\d+)/).slice(1).map(Number);
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 3 });
    await p.setContent(`<html><head><style>@font-face{font-family:P;src:url(data:font/woff2;base64,${font}) format('woff2');font-style:italic;font-weight:600}
    body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(120% 70% at 20% 0%,#FBEAEE 0%,#F7DDE3 55%,#F2CFD8 100%)}
    img{width:96px;height:96px;border-radius:22px;box-shadow:0 12px 30px rgba(142,36,69,.25)}
    div{font-family:P,serif;font-style:italic;font-weight:600;color:#8E2445;font-size:34px;margin-top:18px}</style></head>
    <body><img src="data:image/png;base64,${icon}"><div>monthlies</div></body></html>`);
    await p.waitForTimeout(200);
    await p.screenshot({ path: out + f });
    await p.close();
  }
  await b.close();
})();
