#!/usr/bin/env node
/**
 * Generates PFP-matched, XML-safe atmospheric SVGs for GitHub Profile README
 * featuring BhashaBridge, Jumbo-Typer-Pro, Bio-Trail, and Tech-Verse.
 *
 * Usage:
 *   GITHUB_USERNAME=aishik-1 node scripts/generate-bento.mjs
 */

import fs from "node:fs/promises";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || process.env.GITHUB_REPOSITORY_OWNER || "aishik-1";
const TOKEN = process.env.GITHUB_TOKEN || "";
const OUT_DIR = path.resolve("assets");

const PRIORITY_REPOS = ["BhashaBridge", "Jumbo-Typer-Pro", "Bio-Trail", "Tech-Verse"];

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "atmospheric-profile-generator",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function ghFetch(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API error ${res.status} for ${url}`);
  return res.json();
}

async function fetchAvatarDataUri(avatarUrl) {
  try {
    const res = await fetch(avatarUrl);
    if (!res.ok) return "";
    const buf = Buffer.from(await res.arrayBuffer());
    const mime = res.headers.get("content-type") || "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return "";
  }
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildHeroSvg(user, avatarDataUri) {
  const name = escapeXml(user.name || user.login);
  const login = escapeXml(user.login);
  const location = escapeXml((user.location || "India · IST").toUpperCase());
  const bio = escapeXml(
    (user.bio || "Building atmospheric 3D web experiences, AI companions & full-stack tools.").slice(0, 86)
  );

  const avatarImage = avatarDataUri
    ? `<image href="${avatarDataUri}" x="42" y="72" width="136" height="136" clip-path="url(#pfpClip)" preserveAspectRatio="xMidYMid slice"/>`
    : `<rect x="42" y="72" width="136" height="136" rx="22" fill="#111827"/>`;

  // Subtle animated audio/telemetry equalizer bars
  let bars = "";
  const barHeights = [8, 16, 11, 20, 14, 9, 18, 12];
  barHeights.forEach((h, i) => {
    const x = 676 + i * 9;
    const y = 198 - h;
    const color = i < 4 ? "#ff5a1f" : "#3b82f6";
    bars += `<rect class="eq" x="${x}" y="${y}" width="4" height="${h}" rx="2" fill="${color}" style="animation-delay:${(i * 0.14).toFixed(2)}s"/>`;
  });

  return `<svg width="840" height="260" viewBox="0 0 840 260" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="840" y2="260" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#05060a"/>
      <stop offset="55%" stop-color="#0a0d16"/>
      <stop offset="100%" stop-color="#06080f"/>
    </linearGradient>
    <linearGradient id="prismBorder" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff5a1f"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#3b82f6"/>
    </linearGradient>
    <radialGradient id="warmGlow" cx="0.16" cy="0.55" r="0.35">
      <stop offset="0%" stop-color="#ff5a1f" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ff5a1f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="coolGlow" cx="0.24" cy="0.55" r="0.38">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="pfpClip">
      <rect x="42" y="72" width="136" height="136" rx="22"/>
    </clipPath>
    <style>
      .top { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #9ca3af; letter-spacing: 1.4px; }
      .name { font: 700 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; letter-spacing: -0.8px; }
      .handle { font: 500 13.5px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #93c5fd; }
      .bio { font: 400 14.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #cbd5e1; }
      .pill { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #e2e8f0; }
      @keyframes aura { 0%, 100% { opacity: 0.72; } 50% { opacity: 1; } }
      @keyframes eqPulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.95; } }
      .aura { animation: aura 4s ease-in-out infinite; }
      .eq { animation: eqPulse 1.8s ease-in-out infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="258" rx="20" fill="url(#bg)" stroke="#1f2937" stroke-width="1.2"/>
  <rect class="aura" x="1" y="1" width="838" height="258" rx="20" fill="url(#warmGlow)"/>
  <rect class="aura" x="1" y="1" width="838" height="258" rx="20" fill="url(#coolGlow)"/>

  <circle cx="30" cy="28" r="4" fill="url(#prismBorder)"/>
  <text x="44" y="32" class="top">${escapeXml(name.toUpperCase())}</text>
  <text x="812" y="32" text-anchor="end" class="top">${location}</text>
  <line x1="24" y1="46" x2="816" y2="46" stroke="#1f2937" stroke-width="1"/>

  <rect x="39" y="69" width="142" height="142" rx="24" stroke="url(#prismBorder)" stroke-width="2" fill="none"/>
  ${avatarImage}

  <text x="212" y="108" class="name">${name}</text>
  <text x="212" y="134" class="handle">@${login}  ·  JavaScript  ·  TypeScript  ·  Three.js  ·  AI</text>
  <text x="212" y="166" class="bio">${bio}</text>

  <rect x="212" y="192" width="160" height="3" rx="1.5" fill="url(#prismBorder)"/>
  <text x="386" y="197" class="pill" fill="#9ca3af">THREE.JS 3D EXPERIENCE  ↗</text>
  ${bars}
</svg>`;
}

function buildScenerySvg() {
  let stars = "";
  for (let i = 0; i < 36; i++) {
    const sx = (i * 89 + 31) % 820;
    const sy = (i * 37 + 12) % 72;
    const r = i % 3 === 0 ? 1.3 : 0.85;
    stars += `<circle class="star" cx="${sx}" cy="${sy}" r="${r}" fill="#e2e8f0" style="animation-delay:${(i * 0.18).toFixed(2)}s"/>`;
  }

  let ripples = "";
  for (let i = 0; i < 10; i++) {
    const y = 132 + i * 5;
    const w = 160 - i * 8;
    const x = 420 - w / 2 + Math.sin(i) * 18;
    ripples += `<rect class="ripple" x="${x.toFixed(1)}" y="${y}" width="${w}" height="1.5" rx="0.75" fill="url(#prismHoriz)" opacity="${(0.32 - i * 0.025).toFixed(2)}" style="animation-delay:${(i * 0.2).toFixed(2)}s"/>`;
  }

  return `<svg width="840" height="190" viewBox="0 0 840 190" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="190" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#040509"/>
      <stop offset="62%" stop-color="#090d18"/>
      <stop offset="100%" stop-color="#05070e"/>
    </linearGradient>
    <linearGradient id="prismHoriz" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ff5a1f" stop-opacity="0"/>
      <stop offset="32%" stop-color="#ff5a1f"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="68%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="warmPillar" cx="0.38" cy="0.55" r="0.32">
      <stop offset="0%" stop-color="#ff5a1f" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#ff5a1f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="coolPillar" cx="0.62" cy="0.55" r="0.32">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b1020" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0b1020" stop-opacity="0.85"/>
    </linearGradient>
    <clipPath id="sceneClip">
      <rect x="1" y="1" width="838" height="188" rx="18"/>
    </clipPath>
    <style>
      .lbl { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #e2e8f0; letter-spacing: 1.4px; }
      .sub { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #93c5fd; letter-spacing: 0.8px; }
      @keyframes starTwinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.9; } }
      @keyframes mistDrift { 0%, 100% { transform: translateX(-14px); } 50% { transform: translateX(14px); } }
      @keyframes rippleFade { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.45; } }
      .star { animation: starTwinkle 3.5s ease-in-out infinite; }
      .mist { animation: mistDrift 10s ease-in-out infinite; }
      .ripple { animation: rippleFade 4s ease-in-out infinite; }
    </style>
  </defs>

  <g clip-path="url(#sceneClip)">
    <rect x="1" y="1" width="838" height="188" fill="url(#nightSky)"/>
    ${stars}
    <rect x="0" y="0" width="840" height="190" fill="url(#warmPillar)"/>
    <rect x="0" y="0" width="840" height="190" fill="url(#coolPillar)"/>
    <path d="M0 124 L95 78 L180 105 L290 62 L390 98 L475 56 L580 96 L685 68 L770 102 L840 76 L840 128 L0 128 Z" fill="#0b0f1b"/>
    <path d="M0 128 L65 102 L150 118 L240 88 L345 120 L430 92 L525 118 L630 86 L740 116 L840 94 L840 128 L0 128 Z" fill="#070a12"/>
    <rect class="mist" x="-20" y="98" width="880" height="30" fill="url(#mist)"/>
    <rect x="0" y="128" width="840" height="62" fill="#04060c"/>
    <line x1="0" y1="128" x2="840" y2="128" stroke="url(#prismHoriz)" stroke-width="1.2" opacity="0.7"/>
    ${ripples}
    <text x="26" y="30" class="lbl">ATMOSPHERIC 3D SCENERY  ·  THREE.JS</text>
    <text x="814" y="30" text-anchor="end" class="sub">ENTER LIVE SCENE  ↗</text>
  </g>
  <rect x="1" y="1" width="838" height="188" rx="18" stroke="#1f2937" stroke-width="1.2" fill="none"/>
</svg>`;
}

function buildAboutSvg(reposByName) {
  const specs = [
    {
      name: "BhashaBridge",
      tag: "ai · lang",
      color: "#ff5a1f",
      fallbackDesc: "Cross-language communication & translation bridge prototype",
      flow: ["Input", "AI Bridge", "Output"],
    },
    {
      name: "Jumbo-Typer-Pro",
      tag: "js · app",
      color: "#f59e0b",
      fallbackDesc: "Modern browser-based typing speed & accuracy platform",
      flow: ["Keystrokes", "WPM Engine", "Live UI"],
    },
    {
      name: "Bio-Trail",
      tag: "ai · outdoor",
      color: "#38bdf8",
      fallbackDesc: "AI-powered outdoor companion beyond the screen",
      flow: ["Trail GPS", "AI Guide", "Explore"],
    },
    {
      name: "Tech-Verse",
      tag: "ts · portal",
      color: "#3b82f6",
      fallbackDesc: "Student & developer portal for tech club communities",
      flow: ["Students", "Club Hub", "Events"],
    },
  ];

  const cards = specs
    .map((spec, i) => {
      const repo = reposByName.get(spec.name.toLowerCase());
      const desc = escapeXml((repo?.description || spec.fallbackDesc).replace(/\s+/g, " ").trim().slice(0, 52));
      const lang = escapeXml(repo?.language || "TypeScript");
      const hasLive = Boolean(repo?.homepage);

      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 24 + col * 402;
      const y = 62 + row * 124;

      // Mini 3-step project flowchart inside each card
      const flowNodes = spec.flow
        .map((step, sIdx) => {
          const nx = x + 18 + sIdx * 122;
          const ny = y + 60;
          const arrow =
            sIdx < 2
              ? `<path class="flow-line" d="M${nx + 100} ${ny + 11} H${nx + 118}" stroke="${spec.color}" stroke-width="1.4" stroke-dasharray="3 2"/><polygon points="${nx + 116},${ny + 8} ${nx + 121},${ny + 11} ${nx + 116},${ny + 14}" fill="${spec.color}"/>`
              : "";
          return `
  <rect x="${nx}" y="${ny}" width="100" height="22" rx="6" fill="#0d1322" stroke="#263248" stroke-width="0.9"/>
  <text x="${nx + 50}" y="${ny + 14.5}" text-anchor="middle" class="flow-txt">${escapeXml(step)}</text>
  ${arrow}`;
        })
        .join("");

      return `
  <rect x="${x}" y="${y}" width="390" height="112" rx="12" fill="#090c14" stroke="#1f2937" stroke-width="1"/>
  <circle cx="${x + 18}" cy="${y + 22}" r="4" fill="${spec.color}"/>
  <text x="${x + 30}" y="${y + 26}" class="repo">${escapeXml(spec.name)}</text>
  <rect x="${x + 296}" y="${y + 11}" width="80" height="20" rx="6" fill="#0f172a" stroke="${spec.color}" stroke-width="0.8"/>
  <text x="${x + 336}" y="${y + 24}" text-anchor="middle" class="tag" fill="${spec.color}">${escapeXml(spec.tag)}</text>
  <text x="${x + 18}" y="${y + 46}" class="desc">${desc}</text>
  ${flowNodes}
  <text x="${x + 18}" y="${y + 100}" class="meta">${lang}</text>
  <text x="${x + 374}" y="${y + 100}" text-anchor="end" class="live" fill="${hasLive ? "#34d399" : "#9ca3af"}">${hasLive ? "● LIVE DEPLOY ↗" : "REPOSITORY ↗"}</text>`;
    })
    .join("");

  return `<svg width="840" height="324" viewBox="0 0 840 324" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .sec { font: 600 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f8fafc; }
      .sec-dim { font: 500 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #6b7280; }
      .repo { font: 600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #f8fafc; }
      .tag { font: 600 10px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .desc { font: 400 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #9ca3af; }
      .flow-txt { font: 600 10px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #e2e8f0; }
      .meta { font: 500 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #cbd5e1; }
      .live { font: 600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      @keyframes dashFlow { to { stroke-dashoffset: -10; } }
      .flow-line { animation: dashFlow 1.2s linear infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="322" rx="18" fill="#05060a" stroke="#1f2937" stroke-width="1.2"/>
  <circle cx="28" cy="26" r="4" fill="#ff5a1f"/>
  <text x="40" y="30" class="sec">featured_projects <tspan class="sec-dim">— architecture &amp; builds</tspan></text>
  <text x="816" y="30" text-anchor="end" class="sec-dim">01</text>
  <line x1="24" y1="44" x2="816" y2="44" stroke="#1f2937" stroke-width="1"/>
  ${cards}
</svg>`;
}

function renderTechIcon(id, x, y, color) {
  switch (id) {
    case "js":
      return `<rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#f7df1e"/><text x="${x + 9}" y="${y + 13}" text-anchor="middle" class="ico-txt" fill="#090d16">JS</text>`;
    case "ts":
      return `<rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#3178c6"/><text x="${x + 9}" y="${y + 13}" text-anchor="middle" class="ico-txt" fill="#ffffff">TS</text>`;
    case "py":
      return `<rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/><circle cx="${x + 7}" cy="${y + 7}" r="3" fill="#38bdf8"/><circle cx="${x + 11}" cy="${y + 11}" r="3" fill="#facc15"/>`;
    case "html":
      return `<rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#1e293b" stroke="#e34c26" stroke-width="1"/><text x="${x + 9}" y="${y + 12.5}" text-anchor="middle" class="ico-txt" fill="#fb923c">&lt;/&gt;</text>`;
    case "three":
      return `<polygon points="${x + 9},${y + 2} ${x + 16},${y + 15} ${x + 2},${y + 15}" fill="none" stroke="#ffffff" stroke-width="1.3"/><polygon points="${x + 9},${y + 6} ${x + 13},${y + 13} ${x + 5},${y + 13}" fill="none" stroke="${color}" stroke-width="1"/>`;
    case "webgl":
      return `<polygon points="${x + 9},${y + 1.5} ${x + 16},${y + 5.5} ${x + 16},${y + 12.5} ${x + 9},${y + 16.5} ${x + 2},${y + 12.5} ${x + 2},${y + 5.5}" fill="none" stroke="${color}" stroke-width="1.3"/><circle cx="${x + 9}" cy="${y + 9}" r="2.5" fill="#ff5a1f"/>`;
    case "node":
      return `<polygon points="${x + 9},${y + 1.5} ${x + 16},${y + 5.5} ${x + 16},${y + 12.5} ${x + 9},${y + 16.5} ${x + 2},${y + 12.5} ${x + 2},${y + 5.5}" fill="#22c55e" fill-opacity="0.2" stroke="#22c55e" stroke-width="1.2"/><text x="${x + 9}" y="${y + 12}" text-anchor="middle" class="ico-txt" fill="#4ade80">N</text>`;
    case "react":
      return `<ellipse cx="${x + 9}" cy="${y + 9}" rx="7.5" ry="3" transform="rotate(30 ${x + 9} ${y + 9})" fill="none" stroke="#38bdf8" stroke-width="1"/><ellipse cx="${x + 9}" cy="${y + 9}" rx="7.5" ry="3" transform="rotate(-30 ${x + 9} ${y + 9})" fill="none" stroke="#38bdf8" stroke-width="1"/><circle cx="${x + 9}" cy="${y + 9}" r="2" fill="#38bdf8"/>`;
    case "ai":
      return `<path d="M${x + 9} ${y + 2} L${x + 11} ${y + 7} L${x + 16} ${y + 9} L${x + 11} ${y + 11} L${x + 9} ${y + 16} L${x + 7} ${y + 11} L${x + 2} ${y + 9} L${x + 7} ${y + 7} Z" fill="#a855f7"/>`;
    case "api":
      return `<rect x="${x}" y="${y}" width="18" height="18" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/><text x="${x + 9}" y="${y + 12.5}" text-anchor="middle" class="ico-txt" fill="#38bdf8">{}</text>`;
    case "git":
      return `<circle cx="${x + 5}" cy="${y + 5}" r="2" fill="#ff5a1f"/><circle cx="${x + 5}" cy="${y + 13}" r="2" fill="#ff5a1f"/><circle cx="${x + 13}" cy="${y + 9}" r="2" fill="#38bdf8"/><path d="M${x + 5} ${y + 7} V${y + 11} M${x + 7} ${y + 6} L${x + 11} ${y + 8}" stroke="#cbd5e1" stroke-width="1.2"/>`;
    case "actions":
      return `<circle cx="${x + 9}" cy="${y + 9}" r="7" fill="none" stroke="#3b82f6" stroke-width="1.3"/><polygon points="${x + 7.5},${y + 5.5} ${x + 13},${y + 9} ${x + 7.5},${y + 12.5}" fill="#3b82f6"/>`;
    default:
      return `<circle cx="${x + 9}" cy="${y + 9}" r="4" fill="${color}"/>`;
  }
}

function buildStackSvg() {
  const categories = [
    {
      label: "Languages",
      color: "#ff5a1f",
      items: [
        { name: "JavaScript", icon: "js" },
        { name: "TypeScript", icon: "ts" },
        { name: "Python", icon: "py" },
        { name: "HTML / CSS", icon: "html" },
      ],
    },
    {
      label: "3D & Web",
      color: "#3b82f6",
      items: [
        { name: "Three.js", icon: "three" },
        { name: "WebGL", icon: "webgl" },
        { name: "Node.js", icon: "node" },
        { name: "React / Next.js", icon: "react" },
      ],
    },
    {
      label: "AI & Tools",
      color: "#38bdf8",
      items: [
        { name: "Agentic AI", icon: "ai" },
        { name: "REST APIs", icon: "api" },
        { name: "Git & GitHub", icon: "git" },
        { name: "GitHub Actions", icon: "actions" },
      ],
    },
  ];

  const rows = categories
    .map((cat, rIdx) => {
      const y = 66 + rIdx * 48;
      const cards = cat.items
        .map((item, cIdx) => {
          const x = 148 + cIdx * 168;
          return `
  <rect x="${x}" y="${y}" width="156" height="36" rx="10" fill="#090c14" stroke="#1f2937" stroke-width="1"/>
  ${renderTechIcon(item.icon, x + 10, y + 9, cat.color)}
  <text x="${x + 36}" y="${y + 22}" class="item">${escapeXml(item.name)}</text>`;
        })
        .join("");

      return `
  <text x="24" y="${y + 22}" class="cat" fill="${cat.color}">${escapeXml(cat.label)}</text>
  ${cards}`;
    })
    .join("");

  // Workflow Flowchart at bottom of Stack card
  const workflow = [
    { title: "01. Design & UI", sub: "Figma · CSS · Glass", color: "#ff5a1f" },
    { title: "02. Core & 3D", sub: "TS · JS · Three.js", color: "#f59e0b" },
    { title: "03. AI & Backend", sub: "Node · REST · Agents", color: "#38bdf8" },
    { title: "04. Ship & CI", sub: "GitHub Actions · Vercel", color: "#3b82f6" },
  ];

  const wfSvg = workflow
    .map((step, i) => {
      const x = 24 + i * 204;
      const y = 246;
      const arrow =
        i < 3
          ? `<path class="flow-line" d="M${x + 184} ${y + 22} H${x + 200}" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="3 2"/><polygon points="${x + 198},${y + 19} ${x + 204},${y + 22} ${x + 198},${y + 25}" fill="#60a5fa"/>`
          : "";
      return `
  <rect x="${x}" y="${y}" width="182" height="44" rx="10" fill="#090e1a" stroke="${step.color}" stroke-width="0.9"/>
  <text x="${x + 12}" y="${y + 18}" class="wf-title" fill="${step.color}">${escapeXml(step.title)}</text>
  <text x="${x + 12}" y="${y + 34}" class="wf-sub">${escapeXml(step.sub)}</text>
  ${arrow}`;
    })
    .join("");

  return `<svg width="840" height="314" viewBox="0 0 840 314" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .sec { font: 600 13px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #f8fafc; }
      .sec-dim { font: 500 12px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #6b7280; }
      .cat { font: 600 12px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .item { font: 500 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #e2e8f0; }
      .ico-txt { font: 800 8.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .wf-lbl { font: 600 11px ui-monospace, SFMono-Regular, Menlo, monospace; fill: #9ca3af; letter-spacing: 0.8px; }
      .wf-title { font: 700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace; }
      .wf-sub { font: 400 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; fill: #cbd5e1; }
      @keyframes dashFlow { to { stroke-dashoffset: -10; } }
      .flow-line { animation: dashFlow 1.2s linear infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="838" height="312" rx="18" fill="#05060a" stroke="#1f2937" stroke-width="1.2"/>
  <circle cx="28" cy="26" r="4" fill="#3b82f6"/>
  <text x="40" y="30" class="sec">stack <tspan class="sec-dim">— icons &amp; build workflow</tspan></text>
  <text x="816" y="30" text-anchor="end" class="sec-dim">02</text>
  <line x1="24" y1="44" x2="816" y2="44" stroke="#1f2937" stroke-width="1"/>

  ${rows}

  <line x1="24" y1="216" x2="816" y2="216" stroke="#1f2937" stroke-width="1"/>
  <text x="24" y="236" class="wf-lbl">WORKFLOW PIPELINE  —  HOW I USE MY STACK</text>
  ${wfSvg}
</svg>`;
}

async function main() {
  console.log(`Fetching GitHub data for @${USERNAME}...`);
  const [user, repos] = await Promise.all([
    ghFetch(`https://api.github.com/users/${USERNAME}`),
    ghFetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`),
  ]);

  const avatarDataUri = await fetchAvatarDataUri(user.avatar_url);
  const reposByName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));

  await fs.mkdir(OUT_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, "bento-hero.svg"), buildHeroSvg(user, avatarDataUri)),
    fs.writeFile(path.join(OUT_DIR, "bento-scenery.svg"), buildScenerySvg()),
    fs.writeFile(path.join(OUT_DIR, "bento-about.svg"), buildAboutSvg(reposByName)),
    fs.writeFile(path.join(OUT_DIR, "bento-stack.svg"), buildStackSvg()),
  ]);

  console.log(`Generated 4 XML-safe PFP-matched SVGs in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
