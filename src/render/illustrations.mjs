// Gezeichnete Illustrationen (SVG). Sie sind bewusst keine Fotos und stellen keine Kundenprojekte dar.

// Deterministische Pseudo-Zufallszahlen, damit der Build reproduzierbar bleibt.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function specks(seed, n, w, h, { rMin = 1, rMax = 3.5, cls = 'ill-speck' } = {}) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = (r() * w).toFixed(1);
    const y = (r() * h).toFixed(1);
    const rad = (rMin + r() * (rMax - rMin)).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${rad}" class="${cls}"/>`;
  }
  return out;
}

// Hero: Fenster, auf dem ein sauberer Wischstreifen durch eine staubige Fläche führt.
export function heroIllustration() {
  return `<svg class="hero-ill" viewBox="0 0 560 600" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="hero-ill-title" focusable="false">
  <title id="hero-ill-title">Illustration: Ein Fenster wird mit einem Abzieher sauber gewischt</title>
  <defs>
    <linearGradient id="hi-sky" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#DCE6EE"/><stop offset="0.55" stop-color="#EEF1EC"/><stop offset="1" stop-color="#F7EBD3"/>
    </linearGradient>
    <linearGradient id="hi-wall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F3EEE3"/><stop offset="1" stop-color="#E9E1D1"/>
    </linearGradient>
    <linearGradient id="hi-shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <pattern id="hi-dust" width="140" height="140" patternUnits="userSpaceOnUse">${specks(7, 46, 140, 140, { rMin: 0.8, rMax: 2.6 })}</pattern>
    <mask id="hi-mask" maskUnits="userSpaceOnUse">
      <rect x="0" y="0" width="560" height="600" fill="#fff"/>
      <path class="hero-ill__swipe" d="M120 470 C 170 330, 260 250, 400 150" pathLength="1"/>
    </mask>
    <clipPath id="hi-glass"><rect x="98" y="78" width="364" height="444" rx="6"/></clipPath>
  </defs>
  <rect width="560" height="600" rx="28" fill="url(#hi-wall)"/>
  <circle cx="470" cy="520" r="160" fill="#F6C343" opacity="0.10"/>
  <rect x="80" y="60" width="400" height="480" rx="14" class="ill-frame"/>
  <g clip-path="url(#hi-glass)">
    <rect x="98" y="78" width="364" height="444" fill="url(#hi-sky)"/>
    <path d="M98 410 C 180 380, 260 400, 330 372 S 440 350, 462 360 V522 H98Z" fill="#C9D6CF" opacity="0.7"/>
    <path d="M98 452 C 190 430, 290 450, 462 420 V522 H98Z" fill="#B3C4BA" opacity="0.7"/>
    <rect x="98" y="78" width="364" height="444" fill="#8C8371" opacity="0.32" mask="url(#hi-mask)"/>
    <rect x="98" y="78" width="364" height="444" fill="url(#hi-dust)" opacity="0.9" mask="url(#hi-mask)"/>
    <path d="M150 440 C 200 330, 280 260, 410 180" stroke="url(#hi-shine)" stroke-width="26" fill="none" stroke-linecap="round" class="hero-ill__shine"/>
  </g>
  <rect x="274" y="78" width="12" height="444" class="ill-mullion"/>
  <rect x="98" y="296" width="364" height="12" class="ill-mullion"/>
  <rect x="64" y="532" width="432" height="22" rx="6" class="ill-sill"/>
  <g class="hero-ill__tool">
    <g transform="translate(392 140) rotate(-36)">
      <rect x="-58" y="-9" width="116" height="18" rx="5" fill="#12284A"/>
      <rect x="-54" y="7" width="108" height="6" rx="3" fill="#2B2F36"/>
      <rect x="-9" y="-86" width="18" height="80" rx="9" fill="#F6C343"/>
      <rect x="-9" y="-86" width="18" height="20" rx="9" fill="#E3AE2E"/>
    </g>
  </g>
  <g class="ill-sparkles">
    <path d="M182 210c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20 12-2 18-8 20-20Z"/>
    <path d="M330 300c1.4 8 5.6 12.2 13.6 13.6-8 1.4-12.2 5.6-13.6 13.6-1.4-8-5.6-12.2-13.6-13.6 8-1.4 12.2-5.6 13.6-13.6Z"/>
  </g>
</svg>`;
}

// Bildfläche für Leistungen ohne eigenes Foto.
export function servicePlaceholder(iconSvg, variant) {
  return `<div class="ph ph--${variant}" aria-hidden="true"><span class="ph__lines"></span><span class="ph__icon">${iconSvg}</span></div>`;
}

// Vorher-Nachher-Illustration: Fliesenboden mit Staub und Flecken vs. sauber.
function floor(id, dirty) {
  const tiles = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) {
    tiles.push(`<rect x="${x * 80 + 2}" y="${y * 80 + 2}" width="76" height="76" rx="3" class="${dirty ? 'ba-tile ba-tile--dirty' : 'ba-tile'}"/>`);
  }
  const dirt = dirty
    ? `<g class="ba-dirt">
        <ellipse cx="190" cy="300" rx="120" ry="50" opacity="0.18"/>
        <ellipse cx="540" cy="180" rx="150" ry="60" opacity="0.14"/>
        <ellipse cx="620" cy="400" rx="90" ry="40" opacity="0.2"/>
        ${specks(11, 260, 800, 480, { rMin: 1, rMax: 4.5, cls: 'ba-speck' })}
        <path d="M60 420c40-12 90-14 140-4M420 90c30 10 70 12 110 2" class="ba-streak"/>
      </g>`
    : `<path d="M-40 480 L260 -20 L420 -20 L120 480Z" class="ba-gleam"/>`;
  return `<svg class="ba__svg" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <rect width="800" height="480" class="${dirty ? 'ba-grout ba-grout--dirty' : 'ba-grout'}"/>
    ${tiles.join('')}
    ${dirt}
  </svg>`;
}

export function beforeIllustration() { return floor('b', true); }
export function afterIllustration() { return floor('a', false); }
