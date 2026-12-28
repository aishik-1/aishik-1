#!/usr/bin/env node
/**
 * Generates pixel-art + terminal-inspired, always-animated Bento SVGs
 * for GitHub Profile README (zero external dependencies, Node 18+).
 *
 * Usage:
 *   GITHUB_USERNAME=aishik-1 node scripts/generate-bento.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || process.env.GITHUB_REPOSITORY_OWNER || "aishik-1";
const TOKEN = process.env.GITHUB_TOKEN || "";
const OUT_DIR = path.resolve("assets");

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "pixel-profile-generator",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function ghFetch(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error ${res.status} for ${url}`);
  return res.json();
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// 5x7 Pixel-Art Bitmap Font for blocky gradient letters
const PIXEL_FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
};

function renderPixelWord(word, startX, startY, cell = 11, gap = 3) {
  const palette = ["#22d3ee", "#38bdf8", "#818cf8", "#a855f7", "#d946ef", "#f472b6"];
  let rects = "";
  let cursorX = startX;

  for (let chIdx = 0; chIdx < word.length; chIdx++) {
    const ch = word[chIdx].toUpperCase();
    const grid = PIXEL_FONT[ch];
    if (!grid) {
      cursorX += cell * 3;
      continue;
    }
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === "1") {
          const x = cursorX + c * (cell + gap);
          const y = startY + r * (cell + gap);
          const colorIdx = Math.min(palette.length - 1, Math.floor(((x - startX) / 420) * palette.length));
          const color = palette[Math.max(0, colorIdx)];
          const delay = ((r + c + chIdx) * 0.08).toFixed(2);
          rects += `<rect class="px" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${color}" style="animation-delay:${delay}s"/>`;
        }
      }
    }
    cursorX += grid[0].length * (cell + gap) + cell * 1.1;
  }
  return rects;
}

function renderPixelMosaicAvatar(startX, startY) {
  // Deterministic 14x14 cyber-mosaic portrait pattern inside circular mask
  const colors = ["#0f172a", "#1e1b4b", "#312e81", "#22d3ee", "#818cf8", "#c084fc", "#f472b6", "#fb923c"];
  let cells = "";
  const size = 11;
  const step = 12;
  const cx = 6.5;
  const cy = 6.5;

  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < 14; c++) {
      const dist = Math.hypot(c - cx, r - cy);
      if (dist > 6.7) continue;
      // Mirror horizontally for cool cyber-sprite symmetry
      const mc = c < 7 ? c : 13 - c;
      const hash = (r * 7 + mc * 13 + r * mc) % colors.length;
      const fill = colors[hash];
      const x = startX + c * step;
      const y = startY + r * step;
      const delay = ((r + mc) * 0.12).toFixed(2);
      cells += `<rect class="mosaic" x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${fill}" style="animation-delay:${delay}s"/>`;
    }
  }
  return cells;
}

function buildHeroSvg(user) {
  const name = escapeXml((user.name || user.login).toUpperCase()).slice(0, 24);
  const location = escapeXml((user.location || "INDIA / IST").toUpperCase()).slice(0, 22);
  const pixelWord = renderPixelWord("AISHIK.", 286, 86, 10, 2);
  const mosaic = renderPixelMosaicAvatar(56, 70);

  // Decorative top-right pixel matrix
  let matrix = "";
  const mColors = ["#22d3ee", "#38bdf8", "#818cf8", "#a855f7", "#f472b6"];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 14; c++) {
      if ((r + c) % 2 === 0 || (r * c) % 3 === 1) {
        const col = mColors[(r + c) % mColors.length];
        matrix += `<rect class="px" x="${650 + c * 11}" y="${58 + r * 11}" width="7" height="7" rx="1.5" fill="${col}" opacity="0.7" style="animation-delay:${(c * 0.1).toFixed(2)}s"/>`;
      }
    }
  }

  return `<svg width="840" height="290" viewBox="0 0 840 290" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .top-lbl { font: 700 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; letter-spacing: 1.2px; }
      .prompt { font: 500 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; }
      .drop { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #38bdf8; }
      .tagline { font: 500 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #cbd5e1; letter-spacing: 0.4px; }
      @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.25; } }
      @keyframes pxPulse { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; filter: brightness(1.25); } }
      @keyframes mosaicGlow { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
      .blink { animation: blink 1.3s infinite; }
      .px { animation: pxPulse 2.6s ease-in-out infinite; }
      .mosaic { animation: mosaicGlow 3s ease-in-out infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="288" rx="16" fill="#060913" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Top Header Bar -->
  <circle class="blink" cx="30" cy="28" r="4" fill="#22d3ee"/>
  <text x="42" y="32" class="top-lbl">${name}</text>
  <text x="812" y="32" text-anchor="end" class="top-lbl">${location}</text>
  <line x1="24" y1="46" x2="816" y2="46" stroke="#1e293b" stroke-width="1"/>

  <!-- Corner-Bracketed Pixel Mosaic Avatar -->
  <path d="M40 76 V60 H56 M224 60 H240 V76 M40 226 V242 H56 M224 242 H240 V226" stroke="#475569" stroke-width="1.5" fill="none"/>
  ${mosaic}

  <!-- Prompt & Matrix -->
  <text x="286" y="72" class="prompt">~/profile $ whoami</text>
  ${matrix}

  <!-- Blocky Gradient Pixel Name -->
  ${pixelWord}

  <!-- Next Drop / Active Status -->
  <text x="286" y="218" class="drop">next_drop <tspan fill="#cbd5e1">[ ARCADE MODE LIVE ]</tspan><tspan class="blink" fill="#22d3ee"> ▮</tspan></text>

  <!-- Bottom Divider & Tagline -->
  <line x1="24" y1="248" x2="816" y2="248" stroke="#1e293b" stroke-width="1"/>
  <text x="420" y="271" text-anchor="middle" class="tagline">JavaScript &amp; TypeScript Developer  |  AI &amp; Web Builder  |  Building, Learning &amp; Shipping</text>
</svg>`;
}

function buildCitySvg() {
  // Pixel-art city skyline + retro sunset + animated moving train
  const buildings = [
    { x: 0, w: 46, h: 86 }, { x: 48, w: 38, h: 62 }, { x: 88, w: 54, h: 108 },
    { x: 144, w: 42, h: 74 }, { x: 188, w: 58, h: 96 }, { x: 248, w: 36, h: 58 },
    { x: 286, w: 52, h: 112 }, { x: 340, w: 44, h: 68 }, { x: 386, w: 48, h: 88 },
    { x: 436, w: 40, h: 64 }, { x: 478, w: 56, h: 102 }, { x: 536, w: 38, h: 72 },
    { x: 690, w: 48, h: 98 }, { x: 740, w: 52, h: 116 }, { x: 794, w: 46, h: 82 },
  ];

  let skyline = "";
  buildings.forEach((b, idx) => {
    const y = 148 - b.h;
    skyline += `<rect x="${b.x}" y="${y}" width="${b.w}" height="${b.h}" fill="#0a1024"/>`;
    // Lit pixel windows
    for (let wy = y + 8; wy < 126; wy += 11) {
      for (let wx = b.x + 6; wx < b.x + b.w - 8; wx += 9) {
        if ((wx + wy + idx) % 3 === 0) {
          const wColor = (wx + idx) % 2 === 0 ? "#38bdf8" : "#facc15";
          skyline += `<rect x="${wx}" y="${wy}" width="4" height="5" fill="${wColor}" opacity="0.75"/>`;
        }
      }
    }
  });

  // Stars
  let stars = "";
  for (let i = 0; i < 28; i++) {
    const sx = (i * 97 + 23) % 820;
    const sy = (i * 41 + 11) % 78;
    stars += `<rect class="twinkle" x="${sx}" y="${sy}" width="2" height="2" fill="#e2e8f0" style="animation-delay:${(i * 0.15).toFixed(2)}s"/>`;
  }

  return `<svg width="840" height="168" viewBox="0 0 840 168" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="168" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#050816"/>
      <stop offset="65%" stop-color="#131138"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    <linearGradient id="sun" x1="0" y1="24" x2="0" y2="128" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="55%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
    <clipPath id="cardClip">
      <rect x="1" y="1" width="838" height="166" rx="14"/>
    </clipPath>
    <style>
      .city-title { font: 700 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f8fafc; letter-spacing: 1.4px; }
      .city-sub { font: 700 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #fb923c; letter-spacing: 1px; }
      @keyframes trainMove { 0% { transform: translateX(-220px); } 100% { transform: translateX(920px); } }
      @keyframes twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.95; } }
      .train { animation: trainMove 7.5s linear infinite; }
      .twinkle { animation: twinkle 2.4s ease-in-out infinite; }
    </style>
  </defs>

  <g clip-path="url(#cardClip)">
    <rect x="1" y="1" width="838" height="166" fill="url(#sky)"/>
    ${stars}

    <!-- Retro Pixel Sunset -->
    <circle cx="620" cy="96" r="56" fill="url(#sun)"/>
    <rect x="556" y="88" width="128" height="4" fill="#131138"/>
    <rect x="556" y="99" width="128" height="5" fill="#131138"/>
    <rect x="556" y="111" width="128" height="6" fill="#131138"/>
    <rect x="556" y="124" width="128" height="8" fill="#131138"/>

    <!-- City Skyline -->
    ${skyline}

    <!-- Elevated Rail Track -->
    <rect x="0" y="132" width="840" height="8" fill="#0f172a"/>
    <rect x="0" y="131" width="840" height="2" fill="#334155"/>
    <rect x="0" y="140" width="840" height="28" fill="#060913"/>

    <!-- Animated Neon Train -->
    <g class="train">
      <rect x="0" y="117" width="64" height="14" rx="3" fill="#1e293b" stroke="#22d3ee" stroke-width="1"/>
      <rect x="68" y="117" width="64" height="14" rx="3" fill="#1e293b" stroke="#22d3ee" stroke-width="1"/>
      <rect x="136" y="117" width="64" height="14" rx="3" fill="#1e293b" stroke="#22d3ee" stroke-width="1"/>
      <!-- Train Windows -->
      <rect x="8" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="24" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="40" y="121" width="14" height="5" fill="#fde047"/>
      <rect x="76" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="92" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="108" y="121" width="14" height="5" fill="#38bdf8"/>
      <rect x="144" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="160" y="121" width="10" height="5" fill="#38bdf8"/>
      <rect x="176" y="121" width="16" height="5" fill="#f472b6"/>
    </g>

    <!-- Overlay Labels -->
    <text x="24" y="30" class="city-title">IST / NIGHT SHIFT</text>
    <text x="24" y="48" class="city-sub">LAUNCH INTERACTIVE ARCADE ↗</text>
  </g>
  <rect x="1" y="1" width="838" height="166" rx="14" stroke="#1e293b" stroke-width="1.5" fill="none"/>
</svg>`;
}

function buildAboutSvg(repos) {
  const curated = repos.slice(0, 4);
  const rows = [
    {
      hash: "HEAD",
      tag: "ship",
      color: "#22d3ee",
      msg: curated[0] ? `${curated[0].name} — ${(curated[0].description || "Interactive web build").slice(0, 52)}` : "Shipping interactive web apps & tools",
    },
    {
      hash: "a7f3c1",
      tag: "ai",
      color: "#a855f7",
      msg: curated[1] ? `${curated[1].name} — ${(curated[1].description || "AI & TypeScript prototype").slice(0, 52)}` : "Building AI-powered user experiences",
    },
    {
      hash: "9b4e20",
      tag: "ts",
      color: "#f472b6",
      msg: curated[2] ? `${curated[2].name} — ${(curated[2].description || "TypeScript & modern frontend").slice(0, 52)}` : "Crafting clean TypeScript architectures",
    },
    {
      hash: "4d18e9",
      tag: "web",
      color: "#facc15",
      msg: curated[3] ? `${curated[3].name} — ${(curated[3].description || "Full-stack JavaScript project").slice(0, 52)}` : "Exploring HTML5 Canvas, animations & UI",
    },
    {
      hash: "root",
      tag: "study",
      color: "#34d399",
      msg: "Building in public with JavaScript, TypeScript, Node.js & GitHub Actions",
    },
  ];

  const rowSvg = rows
    .map((r, i) => {
      const y = 78 + i * 44;
      const delay = (i * 0.25).toFixed(2);
      return `
  <rect x="44" y="${y - 16}" width="772" height="34" rx="8" fill="#090e1c" stroke="#1e293b" stroke-width="1"/>
  <rect class="node-pulse" x="25" y="${y - 5}" width="10" height="10" rx="2" fill="#060913" stroke="${r.color}" stroke-width="2" style="animation-delay:${delay}s"/>
  <text x="58" y="${y + 5}" class="hash" fill="${r.color}">${r.hash}</text>
  <rect x="122" y="${y - 9}" width="54" height="20" rx="5" fill="#0f172a" stroke="${r.color}" stroke-width="0.8"/>
  <text x="149" y="${y + 4}" text-anchor="middle" class="tag" fill="${r.color}">${r.tag}</text>
  <text x="192" y="${y + 5}" class="msg">${escapeXml(r.msg)}</text>
  <text x="798" y="${y + 5}" text-anchor="end" class="arrow" fill="${r.color}">↗</text>`;
    })
    .join("");

  return `<svg width="840" height="304" viewBox="0 0 840 304" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .sec { font: 700 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f8fafc; }
      .sec-dim { font: 500 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #64748b; }
      .hash { font: 600 11.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .tag { font: 700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .msg { font: 400 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #e2e8f0; }
      .arrow { font: 700 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
      @keyframes nodePulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
      .node-pulse { animation: nodePulse 2s ease-in-out infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="302" rx="16" fill="#060913" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Section Header -->
  <rect x="24" y="21" width="8" height="8" rx="1.5" fill="#22d3ee"/>
  <text x="40" y="29" class="sec">about <tspan class="sec-dim">— git log --graph</tspan></text>
  <text x="816" y="29" text-anchor="end" class="sec-dim">↗  /  01</text>
  <line x1="24" y1="44" x2="816" y2="44" stroke="#1e293b" stroke-width="1"/>

  <!-- Vertical Git Branch Line -->
  <line x1="30" y1="74" x2="30" y2="260" stroke="#334155" stroke-width="2"/>
  ${rowSvg}
</svg>`;
}

function buildStackSvg() {
  const categories = [
    {
      label: "Programming",
      color: "#22d3ee",
      items: [
        { name: "JavaScript", badge: "JS", bg: "#facc15", fg: "#090d16" },
        { name: "TypeScript", badge: "TS", bg: "#3178c6", fg: "#ffffff" },
        { name: "Python", badge: "PY", bg: "#3572A5", fg: "#ffffff" },
      ],
    },
    {
      label: "Web dev",
      color: "#a855f7",
      items: [
        { name: "HTML5", badge: "H5", bg: "#e34c26", fg: "#ffffff" },
        { name: "CSS3", badge: "C3", bg: "#264de4", fg: "#ffffff" },
        { name: "Node.js", badge: "ND", bg: "#3c873a", fg: "#ffffff" },
        { name: "React", badge: "RX", bg: "#22d3ee", fg: "#090d16" },
      ],
    },
    {
      label: "Dev tools",
      color: "#f472b6",
      items: [
        { name: "Git", badge: "GT", bg: "#f05032", fg: "#ffffff" },
        { name: "GitHub", badge: "GH", bg: "#e2e8f0", fg: "#090d16" },
        { name: "VS Code", badge: "VS", bg: "#007acc", fg: "#ffffff" },
        { name: "Actions", badge: "CI", bg: "#818cf8", fg: "#ffffff" },
      ],
    },
    {
      label: "AI & APIs",
      color: "#facc15",
      items: [
        { name: "Agentic AI", badge: "AI", bg: "#c084fc", fg: "#090d16" },
        { name: "Prompting", badge: ">_", bg: "#22d3ee", fg: "#090d16" },
        { name: "REST APIs", badge: "{}", bg: "#34d399", fg: "#090d16" },
        { name: "Canvas 2D", badge: "2D", bg: "#fb923c", fg: "#090d16" },
      ],
    },
  ];

  const rows = categories
    .map((cat, rIdx) => {
      const y = 72 + rIdx * 54;
      const cards = cat.items
        .map((item, cIdx) => {
          const x = 148 + cIdx * 168;
          const delay = ((rIdx + cIdx) * 0.2).toFixed(2);
          return `
  <rect x="${x}" y="${y}" width="156" height="40" rx="8" fill="#090e1c" stroke="#1e293b" stroke-width="1"/>
  <rect x="${x + 10}" y="${y + 9}" width="22" height="22" rx="5" fill="${item.bg}"/>
  <text x="${x + 21}" y="${y + 24}" text-anchor="middle" class="badge-txt" fill="${item.fg}">${item.badge}</text>
  <text x="${x + 42}" y="${y + 24}" class="item-txt">${item.name}</text>
  <rect class="dot-blink" x="${x + 143}" y="${y + 7}" width="5" height="5" rx="1" fill="${cat.color}" style="animation-delay:${delay}s"/>`;
        })
        .join("");

      return `
  <text x="24" y="${y + 24}" class="cat-lbl" fill="${cat.color}">${cat.label}</text>
  ${cards}`;
    })
    .join("");

  return `<svg width="840" height="302" viewBox="0 0 840 302" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .sec { font: 700 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f8fafc; }
      .sec-dim { font: 500 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #64748b; }
      .cat-lbl { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .badge-txt { font: 800 10px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .item-txt { font: 500 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #e2e8f0; }
      @keyframes dotBlink { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
      .dot-blink { animation: dotBlink 2.2s ease-in-out infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="300" rx="16" fill="#060913" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Section Header -->
  <rect x="24" y="21" width="8" height="8" rx="1.5" fill="#a855f7"/>
  <text x="40" y="29" class="sec">stack <tspan class="sec-dim">— ls ~/stack</tspan></text>
  <text x="816" y="29" text-anchor="end" class="sec-dim">↗  /  02</text>
  <line x1="24" y1="44" x2="816" y2="44" stroke="#1e293b" stroke-width="1"/>

  ${rows}
</svg>`;
}

async function main() {
  console.log(`Fetching GitHub data for @${USERNAME}...`);
  const [user, repos] = await Promise.all([
    ghFetch(`https://api.github.com/users/${USERNAME}`),
    ghFetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`),
  ]);

  const nonForks = repos.filter(
    (r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase()
  );
  const featured = [...nonForks].sort(
    (a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at)
  );

  await fs.mkdir(OUT_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, "bento-hero.svg"), buildHeroSvg(user)),
    fs.writeFile(path.join(OUT_DIR, "bento-city.svg"), buildCitySvg()),
    fs.writeFile(path.join(OUT_DIR, "bento-about.svg"), buildAboutSvg(featured)),
    fs.writeFile(path.join(OUT_DIR, "bento-stack.svg"), buildStackSvg()),
  ]);

  console.log(`Generated 4 pixel-art animated SVGs in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
