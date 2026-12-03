// Usage : node scripts/gen-theme.mjs > src/theme/variables.css
// Génère src/theme/variables.css : palette Ionic complète (clair + sombre) à partir de quelques tokens.
const hex = (h) => h.replace('#', '').match(/../g).map((x) => parseInt(x, 16));
const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const rgb = (h) => hex(h).join(', ');

const themes = {
  light: {
    paper: '#F3F4F1', surface: '#FFFFFF', ink: '#1A2120', muted: '#5C6863', line: '#D8DDD9',
    colors: {
      primary: ['#1F5C4D', '#FFFFFF'],   // toile de reliure vert bouteille
      secondary: ['#2C4466', '#FFFFFF'], // toile bleu encre
      tertiary: ['#7A2E36', '#FFFFFF'],  // toile bordeaux
      success: ['#2D7A4E', '#FFFFFF'],
      warning: ['#865C0E', '#FFFFFF'],
      danger: ['#B3261E', '#FFFFFF'],
      medium: ['#5C6863', '#FFFFFF'],
      light: ['#E8EBE8', '#1A2120'],
      dark: ['#1A2120', '#FFFFFF'],
    },
    onCloth: '#F4F2EC',
    cloth: ['#1F5C4D', '#7A2E36', '#2C4466', '#A8792B', '#4A5652', '#C9C2B2', '#3E6B5E', '#5B3A4E'],
  },
  dark: {
    paper: '#0E1312', surface: '#161D1B', ink: '#E3E9E5', muted: '#9AA6A0', line: '#2A3431',
    colors: {
      primary: ['#8BCDB6', '#0E1312'],
      secondary: ['#9DB6DD', '#0E1312'],
      tertiary: ['#E3A1A8', '#0E1312'],
      success: ['#74CC98', '#0E1312'],
      warning: ['#E5B85C', '#0E1312'],
      danger: ['#F28B82', '#0E1312'],
      medium: ['#9AA6A0', '#0E1312'],
      light: ['#222A28', '#E3E9E5'],
      dark: ['#E3E9E5', '#0E1312'],
    },
    onCloth: '#F4F2EC',
    cloth: ['#2E7563', '#8E3D46', '#3B5680', '#B4893F', '#55625D', '#8F8878', '#4C7D6F', '#6E4C61'],
  },
};

function block(t) {
  const out = [];
  out.push(`  /* Tokens de l'appli (utiliser ceux-ci dans les composants) */`);
  out.push(`  --app-paper: ${t.paper};`, `  --app-surface: ${t.surface};`, `  --app-ink: ${t.ink};`);
  out.push(`  --app-muted: ${t.muted};`, `  --app-line: ${t.line};`);
  t.cloth.forEach((c, i) => out.push(`  --app-cloth-${i + 1}: ${c};`));
  out.push(`  --app-on-cloth: ${t.onCloth};`);
  out.push('', `  /* Couleurs Ionic */`);
  for (const [name, [base, contrast]] of Object.entries(t.colors)) {
    out.push(
      `  --ion-color-${name}: ${base};`,
      `  --ion-color-${name}-rgb: ${rgb(base)};`,
      `  --ion-color-${name}-contrast: ${contrast};`,
      `  --ion-color-${name}-contrast-rgb: ${rgb(contrast)};`,
      `  --ion-color-${name}-shade: ${mix(base, '#000000', 0.12)};`,
      `  --ion-color-${name}-tint: ${mix(base, '#FFFFFF', 0.1)};`,
    );
  }
  out.push('', `  /* Fond, texte et surfaces Ionic */`);
  out.push(
    `  --ion-background-color: ${t.paper};`, `  --ion-background-color-rgb: ${rgb(t.paper)};`,
    `  --ion-text-color: ${t.ink};`, `  --ion-text-color-rgb: ${rgb(t.ink)};`,
    `  --ion-border-color: ${t.line};`,
    `  --ion-toolbar-background: ${t.paper};`, `  --ion-toolbar-border-color: ${t.line};`, `  --ion-toolbar-color: ${t.ink};`,
    `  --ion-item-background: ${t.paper};`, `  --ion-item-border-color: ${t.line};`,
    `  --ion-card-background: ${t.surface};`,
    `  --ion-tab-bar-background: ${t.paper};`, `  --ion-tab-bar-background-focused: ${t.surface};`,
    `  --ion-tab-bar-border-color: ${t.line};`, `  --ion-tab-bar-color: ${t.muted};`,
    `  --ion-tab-bar-color-selected: ${t.colors.primary[0]};`,
    `  --ion-overlay-background-color: ${t.surface};`,
    `  --ion-placeholder-color: ${t.muted};`,
  );
  out.push('', `  /* Paliers (fond → texte, texte → fond) */`);
  for (let s = 50; s <= 950; s += 50) {
    const bg = mix(t.paper, t.ink, s / 1000);
    out.push(`  --ion-background-color-step-${s}: ${bg};`, `  --ion-color-step-${s}: ${bg};`);
  }
  for (let s = 50; s <= 950; s += 50) out.push(`  --ion-text-color-step-${s}: ${mix(t.ink, t.paper, s / 1000)};`);
  return out.join('\n');
}

const darkBody = block(themes.dark) + '\n  color-scheme: dark;';
console.log(`/*
 * Thème de l'appli Librairie — fichier GÉNÉRÉ, voir docs/context/03-implementation-ionic.md.
 * Clair par défaut ; sombre si le système est sombre (sauf choix "light"), ou si data-theme="dark".
 */

:root {
${block(themes.light)}
  color-scheme: light;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${darkBody.replace(/^/gm, '  ')}
  }
}

:root[data-theme='dark'] {
${darkBody}
}
`);
