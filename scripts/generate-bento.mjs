#!/usr/bin/env node
/**
 * Generates modern dark-mode Bento Grid SVG cards for a GitHub Profile README
 * using the GitHub REST API (zero external dependencies, requires Node 18+).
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
  "User-Agent": "bento-profile-generator",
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

function buildHeroSvg(user) {
  const name = escapeXml(user.name || user.login);
  const login = escapeXml(user.login);
  const bio = escapeXml(
    (user.bio || "Building modern web experiences & open-source tools with JavaScript.").slice(0, 88)
  );
  const location = escapeXml(user.location || "Earth");

  return `<svg width="840" height="200" viewBox="0 0 840 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="840" y2="200" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0d1117"/>
      <stop offset="50%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#0b0f19"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#818cf8"/>
      <stop offset="100%" stop-color="#c084fc"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.2" r="0.6">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </radialGradient>
    <style>
      .title { font: 700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; }
      .handle { font: 500 15px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; }
      .bio { font: 400 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #cbd5e1; }
      .pill { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #e2e8f0; }
      @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.85); } }
      .pulse-dot { transform-origin: 48px 46px; animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="198" rx="20" fill="url(#bgGrad)" stroke="#1e293b" stroke-width="1.5"/>
  <rect x="1" y="1" width="838" height="198" rx="20" fill="url(#glow)"/>

  <!-- Status Badge -->
  <rect x="32" y="30" width="196" height="32" rx="16" fill="#0f172a" stroke="#334155" stroke-width="1"/>
  <circle class="pulse-dot" cx="48" cy="46" r="5" fill="#22c55e"/>
  <text x="64" y="50" class="pill">AVAILABLE FOR COLLAB</text>

  <!-- Location Badge -->
  <rect x="240" y="30" width="140" height="32" rx="16" fill="#0f172a" stroke="#334155" stroke-width="1"/>
  <text x="256" y="50" class="pill">📍 ${location.slice(0, 14)}</text>

  <!-- Name & Handle -->
  <text x="32" y="108" class="title">${name}</text>
  <text x="32" y="134" class="handle">@${login} · JavaScript / TypeScript / Modern Web</text>
  <text x="32" y="168" class="bio">${bio}</text>

  <!-- Decorative Accent Bar -->
  <rect x="780" y="34" width="28" height="132" rx="14" fill="url(#accentGrad)" opacity="0.18"/>
  <rect x="792" y="52" width="4" height="96" rx="2" fill="url(#accentGrad)"/>
</svg>`;
}

function buildStatsSvg(user, totalStars, totalForks) {
  const stats = [
    { label: "PUBLIC REPOS", value: formatNumber(user.public_repos), accent: "#38bdf8" },
    { label: "TOTAL STARS", value: formatNumber(totalStars), accent: "#facc15" },
    { label: "FOLLOWERS", value: formatNumber(user.followers), accent: "#c084fc" },
    { label: "TOTAL FORKS", value: formatNumber(totalForks), accent: "#34d399" },
  ];

  const cards = stats
    .map((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 20 + col * 195;
      const y = 56 + row * 72;
      return `
  <rect x="${x}" y="${y}" width="183" height="60" rx="12" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <circle cx="${x + 18}" cy="${y + 22}" r="4" fill="${s.accent}"/>
  <text x="${x + 30}" y="${y + 26}" class="label">${s.label}</text>
  <text x="${x + 18}" y="${y + 49}" class="val">${s.value}</text>`;
    })
    .join("");

  return `<svg width="410" height="210" viewBox="0 0 410 210" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f1f5f9; }
      .sub { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #64748b; }
      .label { font: 600 10px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; letter-spacing: 0.6px; }
      .val { font: 700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; }
    </style>
  </defs>
  <rect x="1" y="1" width="408" height="208" rx="18" fill="#0d1117" stroke="#1e293b" stroke-width="1.5"/>
  <text x="22" y="34" class="heading">⚡ GitHub Metrics</text>
  <text x="388" y="34" text-anchor="end" class="sub">LIVE VIA NODE.JS</text>
  ${cards}
</svg>`;
}

function buildLangsSvg(topLangs) {
  const total = topLangs.reduce((acc, [, count]) => acc + count, 0) || 1;
  let offsetX = 22;
  const barWidth = 366;

  const segments = topLangs
    .map(([lang, count]) => {
      const w = Math.max(8, Math.round((count / total) * barWidth));
      const color = LANG_COLORS[lang] || "#94a3b8";
      const seg = `<rect x="${offsetX}" y="58" width="${w}" height="10" rx="3" fill="${color}"/>`;
      offsetX += w + 2;
      return seg;
    })
    .join("");

  const legend = topLangs
    .slice(0, 6)
    .map(([lang, count], i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 22 + col * 190;
      const y = 94 + row * 34;
      const pct = ((count / total) * 100).toFixed(1);
      const color = LANG_COLORS[lang] || "#94a3b8";
      return `
  <circle cx="${x + 6}" cy="${y}" r="5" fill="${color}"/>
  <text x="${x + 18}" y="${y + 4}" class="lang">${escapeXml(lang)}</text>
  <text x="${x + 168}" y="${y + 4}" text-anchor="end" class="pct">${pct}%</text>`;
    })
    .join("");

  return `<svg width="410" height="210" viewBox="0 0 410 210" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f1f5f9; }
      .sub { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #64748b; }
      .lang { font: 500 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #e2e8f0; }
      .pct { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #94a3b8; }
    </style>
  </defs>
  <rect x="1" y="1" width="408" height="208" rx="18" fill="#0d1117" stroke="#1e293b" stroke-width="1.5"/>
  <text x="22" y="34" class="heading">🧩 Top Languages</text>
  <text x="388" y="34" text-anchor="end" class="sub">BY REPO COUNT</text>
  ${segments}
  ${legend}
</svg>`;
}

function buildProjectsSvg(repos) {
  const top = repos.slice(0, 4);
  const cards = top
    .map((repo, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 20 + col * 405;
      const y = 56 + row * 94;
      const name = escapeXml(repo.name.slice(0, 24));
      const desc = escapeXml((repo.description || "Open-source project on GitHub.").slice(0, 48));
      const lang = escapeXml(repo.language || "Code");
      const color = LANG_COLORS[repo.language] || "#38bdf8";

      return `
  <rect x="${x}" y="${y}" width="393" height="82" rx="14" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="${x + 16}" y="${y + 26}" class="repo">${name}</text>
  <text x="${x + 375}" y="${y + 26}" text-anchor="end" class="meta">★ ${repo.stargazers_count}</text>
  <text x="${x + 16}" y="${y + 48}" class="desc">${desc}</text>
  <circle cx="${x + 21}" cy="${y + 66}" r="4" fill="${color}"/>
  <text x="${x + 31}" y="${y + 70}" class="meta">${lang}</text>`;
    })
    .join("");

  return `<svg width="840" height="252" viewBox="0 0 840 252" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .heading { font: 600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f1f5f9; }
      .sub { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #64748b; }
      .repo { font: 600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #38bdf8; }
      .desc { font: 400 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #94a3b8; }
      .meta { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #cbd5e1; }
    </style>
  </defs>
  <rect x="1" y="1" width="838" height="250" rx="18" fill="#0d1117" stroke="#1e293b" stroke-width="1.5"/>
  <text x="22" y="34" class="heading">🚀 Featured Repositories</text>
  <text x="818" y="34" text-anchor="end" class="sub">AUTO-UPDATED DAILY</text>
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
    fs.writeFile(path.join(OUT_DIR, "bento-hero.svg"), buildHeroSvg(user)),
    fs.writeFile(path.join(OUT_DIR, "bento-stats.svg"), buildStatsSvg(user, totalStars, totalForks)),
    fs.writeFile(path.join(OUT_DIR, "bento-langs.svg"), buildLangsSvg(topLangs)),
    fs.writeFile(path.join(OUT_DIR, "bento-projects.svg"), buildProjectsSvg(featured)),
  ]);

  console.log(`Generated 4 Bento SVG cards in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
