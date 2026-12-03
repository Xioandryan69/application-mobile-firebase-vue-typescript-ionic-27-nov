// Génère les images sources de l'icône et du splash (rendu SVG par Chromium)
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const [out, fontPath] = process.argv.slice(2);

// L'étagère : dos de livres posés sur une planche (coordonnées dans un carré 1024)
function shelf({ spines, plank, band }) {
  const base = 688;
  const items = [
    { x: 300, w: 80, h: 296, fill: spines[0], bands: [34, 262] },
    { x: 392, w: 108, h: 366, fill: spines[1], bands: [30, 46] },
    { x: 512, w: 64, h: 262, fill: spines[2], bands: [] },
    { x: 596, w: 74, h: 300, fill: spines[0], bands: [262], rot: 12 },
  ];
  const parts = items.map((s) => {
    const y = base - s.h;
    const bands = s.bands.map((b) => `<rect x="${s.x + 12}" y="${y + b}" width="${s.w - 24}" height="9" rx="2" fill="${band}"/>`).join('');
    const body = `<rect x="${s.x}" y="${y}" width="${s.w}" height="${s.h}" rx="6" fill="${s.fill}"/>${bands}`;
    return s.rot ? `<g transform="rotate(${s.rot} ${s.x} ${base})">${body}</g>` : body;
  });
  return parts.join('') + `<rect x="276" y="${base}" width="472" height="20" rx="4" fill="${plank}"/>`;
}

const green = '#1F5C4D';
const fg = shelf({ spines: ['#F4F2EC', '#C99A45', '#D9CFB6'], plank: '#F4F2EC', band: green });
const svg = (body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}${body}</svg>`;

function splash(paper, ink, muted) {
  const mark = `<svg width="380" height="380" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="232" fill="${green}"/>${fg}</svg>`;
  return `<html><head><style>
    @font-face { font-family: Literata; src: url('data:font/woff2;base64,${readFileSync(fontPath).toString('base64')}') format('woff2'); font-weight: 200 900; }
    html,body{margin:0;width:2732px;height:2732px;background:${paper};}
    .c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px}
    h1{margin:0;font-family:Literata,serif;font-weight:600;font-size:132px;letter-spacing:-2px;color:${ink}}
    p{margin:-28px 0 0;font-family:Literata,serif;font-size:52px;color:${muted}}
  </style></head><body><div class="c">${mark}<h1>Librairie</h1><p>Le catalogue partagé</p></div></body></html>`;
}

const browser = await chromium.launch({ executablePath: '/snap/bin/chromium' });
const shots = [
  ['icon-only.png', 1024, `<html><body style="margin:0">${svg(fg, green)}</body></html>`, false],
  ['icon-foreground.png', 1024, `<html><body style="margin:0;background:transparent">${svg(fg)}</body></html>`, true],
  ['icon-background.png', 1024, `<html><body style="margin:0">${svg('', green)}</body></html>`, false],
  ['splash.png', 2732, splash('#F3F4F1', '#1A2120', '#5C6863'), false],
  ['splash-dark.png', 2732, splash('#0E1312', '#E3E9E5', '#9AA6A0'), false],
];
for (const [name, size, html, transparent] of shots) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}/${name}`, omitBackground: transparent });
  await page.close();
  console.log('ok', name);
}
await browser.close();
