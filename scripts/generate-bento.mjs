#!/usr/bin/env node
/**
 * Generates always-animated Cyber-Arcade / RPG Game HUD Bento SVG cards
 * for a GitHub Profile README (zero external dependencies, Node 18+).
 *
 * Usage:
 *   GITHUB_USERNAME=your-username node scripts/generate-bento.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || process.env.GITHUB_REPOSITORY_OWNER || "octocat";
const TOKEN = process.env.GITHUB_TOKEN || "";
const OUT_DIR = path.resolve("assets");

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "bento-arcade-generator",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function ghFetch(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API error ${res.status} for ${url}`);
  }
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

function formatNumber(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
};

function computeLevel(user, totalStars, totalForks) {
  const xp = user.public_repos * 25 + totalStars * 40 + user.followers * 30 + totalForks * 20;
  const level = Math.max(1, Math.floor(Math.sqrt(xp / 25)) + 1);
  const nextXp = Math.pow(level, 2) * 25;
  const prevXp = Math.pow(level - 1, 2) * 25;
  const progress = Math.min(100, Math.max(12, Math.round(((xp - prevXp) / Math.max(1, nextXp - prevXp)) * 100)));
  return { level, xp, progress };
}

function buildHeroSvg(user, rpg) {
  const name = escapeXml(user.name || user.login);
  const login = escapeXml(user.login);
  const bio = escapeXml(
    (user.bio || "Crafting interactive web experiences, games & tools with JavaScript.").slice(0, 82)
  );
  const xpBarWidth = Math.round((rpg.progress / 100) * 250);

  return `<svg width="840" height="220" viewBox="0 0 840 220" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="840" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#070b14"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#090d1a"/>
    </linearGradient>
    <linearGradient id="neonGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22d3ee"/>
      <stop offset="50%" stop-color="#a855f7"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
    <pattern id="scanlines" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="2" fill="#000000" fill-opacity="0.18"/>
    </pattern>
    <style>
      .title { font: 800 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; letter-spacing: -0.5px; }
      .handle { font: 600 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #22d3ee; }
      .bio { font: 400 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #cbd5e1; }
      .hud { font: 700 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #e2e8f0; letter-spacing: 0.8px; }
      @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.25; } }
      @keyframes floatShip { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-9px); } }
      @keyframes pulseGlow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
      @keyframes starDrift1 { 0% { transform: translateX(0px); opacity: 0.2; } 50% { opacity: 0.9; } 100% { transform: translateX(-60px); opacity: 0.2; } }
      @keyframes starDrift2 { 0% { transform: translateX(0px); opacity: 0.8; } 100% { transform: translateX(-90px); opacity: 0.1; } }
      @keyframes xpPulse { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.35); } }
      .blink { animation: blink 1.4s infinite; }
      .ship { animation: floatShip 2.8s ease-in-out infinite; }
      .border-glow { animation: pulseGlow 3s ease-in-out infinite; }
      .star1 { animation: starDrift1 4s linear infinite; }
      .star2 { animation: starDrift2 3s linear infinite; }
      .xp-fill { animation: xpPulse 2s ease-in-out infinite; }
    </style>
  </defs>

  <!-- Base & Animated Neon Border -->
  <rect x="2" y="2" width="836" height="216" rx="20" fill="url(#bgGrad)"/>
  <rect class="border-glow" x="2" y="2" width="836" height="216" rx="20" stroke="url(#neonGrad)" stroke-width="2" fill="none"/>

  <!-- Animated Starfield Particles -->
  <g fill="#38bdf8">
    <circle class="star1" cx="620" cy="40" r="2"/>
    <circle class="star2" cx="760" cy="70" r="1.5" fill="#c084fc"/>
    <circle class="star1" cx="690" cy="175" r="2" fill="#f472b6"/>
    <circle class="star2" cx="800" cy="145" r="1.8"/>
    <circle class="star1" cx="560" cy="190" r="1.5" fill="#34d399"/>
  </g>

  <!-- Top Arcade HUD Bar -->
  <rect x="28" y="22" width="166" height="28" rx="8" fill="#0f172a" stroke="#22d3ee" stroke-width="1"/>
  <circle class="blink" cx="44" cy="36" r="4.5" fill="#22c55e"/>
  <text x="56" y="40" class="hud">PLAYER 1 READY</text>

  <rect x="206" y="22" width="108" height="28" rx="8" fill="#0f172a" stroke="#a855f7" stroke-width="1"/>
  <text x="220" y="40" class="hud" fill="#e9d5ff">LVL ${rpg.level} MAGE</text>

  <!-- Player Info -->
  <text x="28" y="92" class="title">${name}</text>
  <text x="28" y="116" class="handle">&gt; @${login} // JS · TS · GAME-DEV · WEB</text>
  <text x="28" y="144" class="bio">${bio}</text>

  <!-- Animated XP Bar -->
  <text x="28" y="176" class="hud" fill="#94a3b8">XP ${formatNumber(rpg.xp)}</text>
  <rect x="98" y="166" width="250" height="12" rx="6" fill="#020617" stroke="#334155" stroke-width="1"/>
  <rect class="xp-fill" x="98" y="166" width="${xpBarWidth}" height="12" rx="6" fill="url(#neonGrad)"/>
  <text x="358" y="176" class="hud" fill="#22d3ee">${rpg.progress}% TO LVL ${rpg.level + 1}</text>

  <!-- Floating Pixel Spaceship / Arcade Sprite -->
  <g class="ship" transform="translate(685, 52)">
    <!-- Thruster Flame -->
    <rect class="blink" x="34" y="88" width="12" height="18" rx="3" fill="#f97316"/>
    <rect class="blink" x="37" y="92" width="6" height="10" rx="2" fill="#facc15"/>
    <!-- Pixel Ship Body -->
    <rect x="34" y="8" width="12" height="16" fill="#22d3ee"/>
    <rect x="24" y="24" width="32" height="18" fill="#38bdf8"/>
    <rect x="12" y="42" width="56" height="22" fill="#818cf8"/>
    <rect x="4" y="54" width="72" height="16" fill="#6366f1"/>
    <rect x="18" y="70" width="44" height="12" fill="#4f46e5"/>
    <!-- Cockpit -->
    <rect x="32" y="34" width="16" height="16" rx="3" fill="#0f172a"/>
    <rect x="35" y="37" width="10" height="10" rx="2" fill="#34d399"/>
    <!-- Wing Cannons -->
    <rect x="6" y="40" width="6" height="14" fill="#ec4899"/>
    <rect x="68" y="40" width="6" height="14" fill="#ec4899"/>
  </g>

  <!-- Subtle CRT Scanlines -->
  <rect x="2" y="2" width="836" height="216" rx="20" fill="url(#scanlines)" pointer-events="none"/>
</svg>`;
}

function buildStatsSvg(user, totalStars, totalForks) {
  const stats = [
    { label: "QUESTS (REPOS)", value: formatNumber(user.public_repos), accent: "#22d3ee", pct: Math.min(100, 30 + user.public_repos * 2) },
    { label: "STARS EARNED", value: formatNumber(totalStars), accent: "#facc15", pct: Math.min(100, 25 + totalStars * 3) },
    { label: "PARTY (FOLLOWERS)", value: formatNumber(user.followers), accent: "#c084fc", pct: Math.min(100, 20 + user.followers * 3) },
    { label: "LOOT (FORKS)", value: formatNumber(totalForks), accent: "#34d399", pct: Math.min(100, 20 + totalForks * 4) },
  ];

  const cards = stats
    .map((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 20 + col * 192;
      const y = 56 + row * 74;
      const barW = Math.round((s.pct / 100) * 150);
      return `
  <rect x="${x}" y="${y}" width="180" height="64" rx="12" fill="#090f1d" stroke="#1e293b" stroke-width="1"/>
  <circle class="dot-pulse" cx="${x + 16}" cy="${y + 20}" r="4" fill="${s.accent}"/>
  <text x="${x + 26}" y="${y + 23}" class="label">${s.label}</text>
  <text x="${x + 16}" y="${y + 44}" class="val">${s.value}</text>
  <rect x="${x + 16}" y="${y + 52}" width="150" height="4" rx="2" fill="#1e293b"/>
  <rect class="bar-glow" x="${x + 16}" y="${y + 52}" width="${barW}" height="4" rx="2" fill="${s.accent}"/>`;
    })
    .join("");

  return `<svg width="410" height="218" viewBox="0 0 410 218" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 700 14px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f1f5f9; }
      .sub { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #22d3ee; }
      .label { font: 700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; }
      .val { font: 800 19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
      .dot-pulse { animation: pulse 1.8s ease-in-out infinite; }
      .bar-glow { animation: pulse 2.4s ease-in-out infinite; }
    </style>
  </defs>
  <rect x="1.5" y="1.5" width="407" height="215" rx="18" fill="#070b14" stroke="#1e293b" stroke-width="1.5"/>
  <text x="20" y="34" class="heading">🎮 CHARACTER STATS</text>
  <text x="390" y="34" text-anchor="end" class="sub">● ONLINE</text>
  ${cards}
</svg>`;
}

function buildLangsSvg(topLangs) {
  const total = topLangs.reduce((acc, [, count]) => acc + count, 0) || 1;
  const rows = topLangs
    .slice(0, 4)
    .map(([lang, count], i) => {
      const y = 62 + i * 36;
      const pct = Math.round((count / total) * 100);
      const barW = Math.max(18, Math.round((pct / 100) * 230));
      const color = LANG_COLORS[lang] || "#38bdf8";
      return `
  <text x="20" y="${y + 12}" class="lang">${escapeXml(lang)}</text>
  <rect x="120" y="${y + 3}" width="230" height="10" rx="5" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <rect class="skill-bar" x="120" y="${y + 3}" width="${barW}" height="10" rx="5" fill="${color}" style="animation-delay:${i * 0.25}s"/>
  <text x="390" y="${y + 12}" text-anchor="end" class="pct">${pct}%</text>`;
    })
    .join("");

  return `<svg width="410" height="218" viewBox="0 0 410 218" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 700 14px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f1f5f9; }
      .sub { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #a855f7; }
      .lang { font: 600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #e2e8f0; }
      .pct { font: 700 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; }
      @keyframes shimmer { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
      .skill-bar { animation: shimmer 2.2s ease-in-out infinite; }
    </style>
  </defs>
  <rect x="1.5" y="1.5" width="407" height="215" rx="18" fill="#070b14" stroke="#1e293b" stroke-width="1.5"/>
  <text x="20" y="34" class="heading">⚔️ SKILL LOADOUT</text>
  <text x="390" y="34" text-anchor="end" class="sub">TECH TREE</text>
  ${rows || `<text x="20" y="80" class="lang">No skills unlocked yet.</text>`}
</svg>`;
}

function buildProjectsSvg(repos) {
  const top = repos.slice(0, 4);
  const cards = top
    .map((repo, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 20 + col * 405;
      const y = 56 + row * 96;
      const name = escapeXml(repo.name.slice(0, 22));
      const desc = escapeXml((repo.description || "Open-source quest on GitHub.").slice(0, 46));
      const lang = escapeXml(repo.language || "Code");
      const color = LANG_COLORS[repo.language] || "#22d3ee";
      const rank = repo.stargazers_count >= 10 ? "S-RANK" : repo.stargazers_count >= 2 ? "A-RANK" : "QUEST";

      return `
  <rect x="${x}" y="${y}" width="393" height="84" rx="14" fill="#090f1d" stroke="#1e293b" stroke-width="1"/>
  <text x="${x + 16}" y="${y + 26}" class="repo">▸ ${name}</text>
  <rect x="${x + 315}" y="${y + 12}" width="62" height="20" rx="6" fill="#0f172a" stroke="${color}" stroke-width="1"/>
  <text x="${x + 346}" y="${y + 25}" text-anchor="middle" class="rank" fill="${color}">${rank}</text>
  <text x="${x + 16}" y="${y + 48}" class="desc">${desc}</text>
  <circle cx="${x + 21}" cy="${y + 68}" r="4" fill="${color}"/>
  <text x="${x + 31}" y="${y + 72}" class="meta">${lang}</text>
  <text x="${x + 375}" y="${y + 72}" text-anchor="end" class="meta">★ ${repo.stargazers_count} · ⑂ ${repo.forks_count}</text>`;
    })
    .join("");

  return `<svg width="840" height="256" viewBox="0 0 840 256" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 700 14px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f1f5f9; }
      .sub { font: 700 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #facc15; }
      .repo { font: 700 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #22d3ee; }
      .desc { font: 400 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #94a3b8; }
      .meta { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #cbd5e1; }
      .rank { font: 700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0.3; } }
      .press-start { animation: blink 1.5s infinite; }
    </style>
  </defs>
  <rect x="1.5" y="1.5" width="837" height="253" rx="18" fill="#070b14" stroke="#1e293b" stroke-width="1.5"/>
  <text x="22" y="34" class="heading">🕹️ ACTIVE QUESTS</text>
  <text x="818" y="34" text-anchor="end" class="sub press-start">PRESS START ▸</text>
  ${cards}
</svg>`;
}

async function main() {
  console.log(`Fetching GitHub data for @${USERNAME}...`);
  const [user, repos] = await Promise.all([
    ghFetch(`https://api.github.com/users/${USERNAME}`),
    ghFetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`),
  ]);

  const nonForks = repos.filter((r) => !r.fork);
  const totalStars = nonForks.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = nonForks.reduce((sum, r) => sum + r.forks_count, 0);
  const rpg = computeLevel(user, totalStars, totalForks);

  const langCounts = {};
  for (const r of nonForks) {
    if (r.language) {
      langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    }
  }
  const topLangs = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const featured = [...nonForks].sort(
    (a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at)
  );

  await fs.mkdir(OUT_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, "bento-hero.svg"), buildHeroSvg(user, rpg)),
    fs.writeFile(path.join(OUT_DIR, "bento-stats.svg"), buildStatsSvg(user, totalStars, totalForks)),
    fs.writeFile(path.join(OUT_DIR, "bento-langs.svg"), buildLangsSvg(topLangs)),
    fs.writeFile(path.join(OUT_DIR, "bento-projects.svg"), buildProjectsSvg(featured)),
  ]);

  console.log(`Generated 4 animated arcade Bento SVG cards in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
