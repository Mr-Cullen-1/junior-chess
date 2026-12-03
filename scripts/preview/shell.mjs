import { copyFileSync, existsSync, writeFileSync } from 'node:fs';

// One browser identity for development, production preview and offline delivery.
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#16191d"/><rect x="3" y="3" width="58" height="58" rx="12" fill="none" stroke="#d8bc83" stroke-opacity=".5"/><path d="M18 13h7v8h5v-8h7v8h5v-8h7v16l-6 5 2 13H22l2-13-6-5z" fill="#eddbb5"/><path d="M18 49h31v6H18z" fill="#d8bc83"/><path d="M25 35h17" stroke="#9c7845" stroke-width="2"/><circle cx="52" cy="12" r="4" fill="#fa4f28"/></svg>`;

export function writeShell(out) {
  writeFileSync(`${out}/favicon.svg`, icon);
  if (existsSync('handoff/cover.png')) copyFileSync('handoff/cover.png', `${out}/cover.png`);
  writeFileSync(`${out}/index.html`, `<!doctype html>
<html lang="uz"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Junior Chess — Shaxmat</title>
<meta name="description" content="Junior Chess: do‘stingiz yoki kompyuter bilan shaxmat o‘ynang. 2D va 3D taxta, uchta qiyinlik darajasi va qulay boshqaruv.">
<meta name="theme-color" content="#16191d"><meta name="color-scheme" content="dark light">
<link rel="icon" type="image/svg+xml" href="./favicon.svg">
<meta property="og:title" content="Junior Chess — Shaxmat"><meta property="og:type" content="website">
<meta property="og:description" content="Har yurish — yangi imkoniyat. Do‘stingiz yoki kompyuterga qarshi o‘ynang.">
<meta property="og:image" content="./cover.png"><meta name="twitter:card" content="summary_large_image">
<style>html,body,#app{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#16191d}body{height:100dvh}.host-exit{height:100%;display:grid;place-content:center;gap:20px;text-align:center;color:#eddbb5;font:16px system-ui}.host-exit h1{font-weight:500}.host-exit button{font:inherit;border:1px solid #8b744a;border-radius:12px;padding:16px 32px;background:#d8bc83;color:#16191d;cursor:pointer}.host-exit button:focus-visible{outline:3px solid #fff;outline-offset:4px}</style>
</head><body><div id="app"></div><script src="app.js"></script></body></html>`);
}
