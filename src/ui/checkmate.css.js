export const CHECKMATE_CSS = `
.chess-app .ch-board .is-checkmated::after{content:'';position:absolute;inset:2px;border:3px solid var(--check);border-radius:5px;z-index:3;pointer-events:none;box-shadow:0 0 18px var(--check);animation:ch-mate-ring .85s ease-out .28s 2 both}
.chess-app .ch-board .is-checkmated .ch-glow{animation:none;opacity:.8}
.chess-app .ch-board .is-checkmated .ch-piece{transform-origin:50% 88%;rotate:-14deg;animation:ch-mate-king .75s cubic-bezier(.2,.7,.3,1) .28s both}
.chess-app .ch-board .is-mating-piece .ch-piece{filter:drop-shadow(0 0 5px var(--accent)) drop-shadow(0 3px 2px var(--shadow))}
.chess-app .ch-mate-banner{position:absolute;left:50%;translate:-50% -50%;z-index:10;display:flex;align-items:center;flex-direction:column;gap:5px;width:min(86%,360px);padding:18px 16px;border:1px solid var(--accent-edge);border-radius:16px;background:var(--surface-solid);color:var(--text);box-shadow:0 12px 36px var(--shadow);text-align:center;pointer-events:none;animation:ch-mate-arrive .35s ease-out .35s both}
.chess-app .ch-mate-eyebrow{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;color:var(--text-dim)}
.chess-app .ch-mate-banner strong{font-size:clamp(24px,calc(var(--sq)*.55),36px);line-height:1.1;font-weight:800;color:var(--accent)}
.chess-app .ch-mate-winner{font-size:14px;font-weight:700;line-height:1.4}
.chess-app .ch-mate-explanation{font-size:12px;font-weight:400;line-height:1.4;color:var(--text-dim)}
.chess-app.ch-compact .ch-mate-banner{padding:12px;gap:3px}
@keyframes ch-mate-king{0%{rotate:0deg}65%{rotate:-18deg}100%{rotate:-14deg}}
@keyframes ch-mate-ring{0%{opacity:.35;box-shadow:0 0 0 var(--check)}55%{opacity:1;box-shadow:0 0 20px var(--check)}100%{opacity:.9;box-shadow:0 0 8px var(--check)}}
@keyframes ch-mate-arrive{from{opacity:0;scale:.94}to{opacity:1;scale:1}}
.chess-app.ch-no-motion .is-checkmated .ch-piece{rotate:none}
@media(prefers-reduced-motion:reduce){
 .chess-app .ch-mate-banner,.chess-app .ch-board .is-checkmated::after,.chess-app .ch-board .is-checkmated .ch-piece{animation:none}
 .chess-app .ch-board .is-checkmated .ch-piece{rotate:none}
}
`;
