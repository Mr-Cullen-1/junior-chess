// Butun CSS — faqat `.chess-app` ildizi ichida (CLAUDE.md qoida 7: html/body/#root/button/* uchun global qoida yo'q).
// Ranglar/radiuslar tokenlardan (src/ui/theme.js -> CSS o'zgaruvchilar). Animatsiya nomlari `ch-` bilan boshlanadi.
// Dizayn tili: "Junior GameLab" — pastel fon, oq kartalar (pastki qirra), qalin 3D tugmalar (2px chegara + 4px qirra, bosilganda cho'kadi),
// binafsha halqali taxta, robot-murabbiy. Qiymatlar docs/DESIGN.md §14.

import { ORIGINS_CSS } from './origins.css.js';
import { PROFILE_CSS } from './profile.css.js';
import { PERSONALIZATION_CSS } from './personalization.css.js';
import { CHECKMATE_CSS } from './checkmate.css.js';

export const CSS = `
.chess-app{position:relative;width:100%;height:100%;min-height:0;overflow:hidden;box-sizing:border-box;
  background:linear-gradient(155deg,var(--stage-bg) 0%,var(--stage-bg2) 100%);
  color:var(--text);font-family:var(--font-ui);font-size:14px;line-height:1.25;font-weight:600;
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.chess-app *,.chess-app *::before,.chess-app *::after{box-sizing:border-box}
.chess-app button{font:inherit;color:inherit;margin:0}
.chess-app :focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.chess-app .ch-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ---------- fon: nur dog'lari, shaxmat naqshi, suzuvchi bezaklar ---------- */
.ch-bg{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;
  background:radial-gradient(60% 55% at 92% 4%,var(--blob-a),transparent 70%),radial-gradient(58% 52% at 2% 98%,var(--blob-b),transparent 70%),
    radial-gradient(38% 38% at 50% 52%,var(--glow),transparent 72%)}
.ch-bg::before{content:'';position:absolute;inset:-6%;background:conic-gradient(var(--deco) 25%,transparent 0 50%,var(--deco) 0 75%,transparent 0) 0 0/88px 88px;
  -webkit-mask-image:radial-gradient(80% 72% at 50% 46%,transparent 40%,#000 100%);mask-image:radial-gradient(80% 72% at 50% 46%,transparent 40%,#000 100%)}
.ch-bg-piece{position:absolute;width:auto;opacity:var(--deco-piece);filter:saturate(.85);animation:ch-drift 9s ease-in-out infinite alternate}
.ch-bg-piece.p1{left:-1%;bottom:-5%;height:46%;transform:rotate(-9deg)}
.ch-bg-piece.p2{right:-1%;top:-3%;height:42%;transform:rotate(11deg);animation-delay:-3s}
.ch-bg-piece.p3{right:15%;bottom:-8%;height:30%;transform:rotate(-5deg);animation-delay:-6s}
.ch-bg.is-game .ch-bg-piece{display:none}
@keyframes ch-drift{from{translate:0 0}to{translate:0 -14px}}
@keyframes ch-bob{0%,100%{translate:0 0}50%{translate:0 -10px}}
@keyframes ch-fade{from{opacity:0}to{opacity:1}}
@keyframes ch-rise{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
/* Kirish animatsiyalari faqat shaffoflik: bosish koordinatalari (sensor/sichqoncha/test) siljimasligi uchun */
@keyframes ch-in{from{opacity:0}to{opacity:1}}

/* ---------- maket ---------- */
.ch-stage{position:absolute;inset:0;z-index:1;display:flex;padding:8px 10px;gap:16px}
.ch-main{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;min-height:0;width:100%}
.ch-main>.ch-col{width:var(--col,100%);flex:none}
.ch-slot{flex:1 1 0;min-height:0;min-width:0;width:100%;display:flex;align-items:center;justify-content:center;gap:12px}
.ch-wide .ch-stage{flex-direction:column;align-items:center;padding:14px 20px;gap:10px}
.ch-body{flex:1 1 0;min-height:0;max-width:100%;display:flex;gap:22px;align-items:stretch}
.ch-wide .ch-main{flex:none;width:calc(var(--board-px) + 24px);position:relative}
.ch-wide .ch-main::before{content:'';position:absolute;left:50%;top:50%;width:130%;height:96%;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(closest-side,var(--ring),transparent);opacity:.55;pointer-events:none}
.ch-wide .ch-slot{position:relative}
.ch-side{flex:none;display:flex;flex-direction:column;gap:10px;min-height:0;animation:ch-in .45s .08s both cubic-bezier(.2,.9,.3,1)}
.ch-side .ch-moves{flex:1 1 0;min-height:0}
.ch-main>.ch-col,.ch-tall .ch-slot{animation:ch-in .4s both cubic-bezier(.2,.9,.3,1)}

/* ---------- yuqori panel (keng maket) ---------- */
.ch-gbar{flex:none;width:100%;height:62px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;animation:ch-in .4s both cubic-bezier(.2,.9,.3,1)}
.ch-logo-badge{justify-self:start}
.ch-gtitle{display:flex;align-items:center;justify-content:center;gap:10px;min-width:0}
.ch-gmascot{flex:none;width:auto;height:54px;animation:ch-bob-s 3.2s ease-in-out infinite}
.ch-gtext{display:flex;flex-direction:column;align-items:flex-start;gap:3px}
.ch-gtext strong{font-size:30px;font-weight:900;letter-spacing:.4px;line-height:1;text-shadow:0 3px 0 rgba(108,71,255,.2)}
.ch-modechip{display:inline-flex;align-items:center;padding:3px 12px;border-radius:99px;background:var(--violet-soft);color:var(--violet);font-size:13px;font-weight:800;white-space:nowrap;
  box-shadow:inset 0 0 0 2px rgba(108,71,255,.18)}
.is-dark .ch-modechip{color:#CFC4FF}
.ch-gbar-right{justify-self:end;display:flex;align-items:center;gap:10px}
.ch-logo-badge{display:inline-flex;align-items:center;padding:6px 12px;border-radius:14px;background:#fff;border:2px solid var(--edge);box-shadow:0 3px 0 var(--edge)}
.ch-logo-badge img{display:block;height:clamp(22px,3.6vh,30px);width:auto}
.ch-round,.ch-icon-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:46px;height:46px;padding:0;border-radius:50%;
  border:2px solid var(--edge-strong);background:var(--surface-solid);color:var(--text);cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 var(--edge-strong);transition:transform .08s,box-shadow .08s,background .15s,color .15s}
.ch-round:hover,.ch-icon-btn:hover{background:var(--violet-soft);color:var(--violet)}
.ch-round:active,.ch-icon-btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--edge-strong)}
.ch-round[aria-pressed="false"]{color:var(--text-dim)}

/* ---------- taxta ---------- */
.ch-board{--frame:7px;position:relative;flex:none;padding:var(--frame);border-radius:22px;
  background:linear-gradient(150deg,rgba(255,255,255,.24),rgba(255,255,255,0) 40%),var(--board-frame);
  box-shadow:0 0 0 6px var(--ring),0 8px 0 rgba(20,10,70,.38),0 26px 44px var(--shadow),inset 0 2px 0 rgba(255,255,255,.3);
  animation:ch-board-in .55s cubic-bezier(.2,1,.3,1) both}
@keyframes ch-board-in{from{opacity:0}to{opacity:1}}
.theme-cream{box-shadow:0 0 0 6px var(--ring),0 9px 0 #1E1B39,0 24px 40px var(--shadow),inset 0 2px 0 rgba(255,255,255,.55)}
.theme-cream .ch-grid{box-shadow:0 0 0 2px rgba(140,90,40,.4)}
.theme-cyber{box-shadow:0 0 0 2px var(--board-accent),0 0 0 7px var(--ring),0 0 30px rgba(0,212,255,.22),0 8px 0 rgba(0,0,0,.4),0 26px 44px rgba(0,0,0,.5)}
.ch-grid{position:relative;display:grid;grid-template-columns:repeat(8,var(--sq));grid-template-rows:repeat(8,var(--sq));touch-action:none;outline:none;border-radius:14px;box-shadow:0 0 0 2px rgba(10,5,40,.28)}
.ch-row{display:contents}
.ch-sq{position:relative;width:var(--sq);height:var(--sq);display:flex;align-items:center;justify-content:center;outline:none;
  background-color:var(--sq-light);background-image:var(--tex-light,none);background-size:100% 100%}
.ch-sq.is-dark{background-color:var(--sq-dark);background-image:var(--tex-dark,none)}
.ch-row:first-child>.ch-sq:first-child{border-top-left-radius:13px}
.ch-row:first-child>.ch-sq:nth-child(8){border-top-right-radius:13px}
.ch-row:nth-child(8)>.ch-sq:first-child{border-bottom-left-radius:13px}
.ch-row:nth-child(8)>.ch-sq:nth-child(8){border-bottom-right-radius:13px}
.theme-cyber .ch-sq{box-shadow:inset 0 0 0 .5px rgba(0,212,255,.12)}
.ch-sq::before{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit}
.ch-sq.is-last::before{background:var(--last-move);box-shadow:inset 0 0 0 3px rgba(255,207,39,.95)}
.ch-sq.is-capture::before{background:rgba(245,158,11,.28)}
.ch-sq.is-selected::before{background:rgba(47,191,107,.5);box-shadow:inset 0 0 0 4px var(--legal)}
.ch-sq:focus-visible{outline:3px solid var(--focus);outline-offset:-3px;z-index:6}
.ch-sq.is-cap::after{content:'';position:absolute;z-index:7;left:10%;top:10%;width:80%;height:80%;border-radius:50%;border:4px solid #FFD43B;pointer-events:none;
  animation:ch-burst .55s ease-out forwards}
@keyframes ch-burst{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.55)}}
@media (hover:hover){
  .ch-sq.is-own{cursor:grab}
  .ch-sq.is-own:hover .ch-piece{transform:translateY(-2px) scale(1.05)}
  .ch-sq.is-target:hover::before,.ch-sq.is-capture:hover::before{background:rgba(47,191,107,.32)}
  .ch-sq.is-target,.ch-sq.is-capture{cursor:pointer}
}
.ch-piece{position:relative;z-index:2;height:90%;width:auto;pointer-events:none;-webkit-user-drag:none;transition:transform .12s;
  filter:drop-shadow(0 3px 2px rgba(20,10,70,.4))}
.ch-sq.is-selected .ch-piece{transform:translateY(-3px) scale(1.07)}
.ch-sq.is-drag-src .ch-piece{opacity:.3}
.ch-ghost{position:absolute;left:0;top:0;z-index:20;height:calc(var(--sq)*.98);width:auto;pointer-events:none;will-change:transform;
  filter:drop-shadow(0 10px 7px rgba(20,10,70,.45))}
.ch-sq.is-hint::before{background:rgba(47,191,107,.3);box-shadow:inset 0 0 0 3px var(--legal)}
.ch-hint{position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none;animation:ch-fade .2s ease-out}
.ch-hint line{stroke:var(--legal);stroke-width:.16;stroke-linecap:round;opacity:.92}
.ch-hint polygon{fill:var(--legal);opacity:.92}
.ch-dot{position:absolute;z-index:3;width:30%;height:30%;border-radius:50%;background:var(--legal);opacity:.9;box-shadow:0 0 0 2px rgba(255,255,255,.7);animation:ch-dot-in .18s ease-out}
@keyframes ch-dot-in{from{transform:scale(.3);opacity:0}to{transform:none;opacity:.9}}
.ch-ring{position:absolute;z-index:3;inset:5%;border-radius:50%;border:max(3px,calc(var(--sq)*.08)) solid var(--capture);opacity:.95;pointer-events:none;animation:ch-dot-in .18s ease-out}
.ch-glow{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:radial-gradient(circle,rgba(244,63,94,.95) 0%,rgba(244,63,94,.55) 46%,rgba(244,63,94,0) 74%);animation:ch-pulse 1.2s ease-in-out infinite}
@keyframes ch-pulse{0%,100%{opacity:.65;transform:scale(.92)}50%{opacity:1;transform:scale(1.06)}}
.ch-coord{position:absolute;z-index:4;font-size:max(9px,calc(var(--sq)*.2));font-weight:800;line-height:1;pointer-events:none}
.ch-rank{top:3px;left:4px}
.ch-file{bottom:2px;right:4px}
.ch-sq.is-light .ch-coord{color:var(--coord-on-light)}
.ch-sq.is-dark .ch-coord{color:var(--coord-on-dark)}

/* ---------- promotion ---------- */
.ch-promo-layer{position:absolute;inset:0;z-index:30;background:var(--overlay);border-radius:22px;animation:ch-fade .15s}
.ch-promo{position:absolute;display:flex;flex-direction:column;background:var(--surface-solid);border:2px solid var(--edge-strong);
  border-radius:16px;overflow:hidden;box-shadow:0 5px 0 var(--edge-strong),0 12px 26px var(--shadow);animation:ch-in .18s}
.ch-promo.up{flex-direction:column-reverse}
.ch-promo-btn{width:100%;height:var(--btn);display:flex;align-items:center;justify-content:center;padding:4px;border:0;background:transparent;cursor:pointer}
.ch-promo-btn img{height:86%;width:auto;pointer-events:none}
.ch-promo-btn:hover,.ch-promo-btn:focus-visible{background:var(--violet-soft);outline-offset:-3px}

/* ---------- o'yinchi kartalari ---------- */
.ch-card{position:relative;display:flex;align-items:center;gap:10px;min-height:58px;padding:7px 12px;border-radius:18px;
  background:var(--surface-solid);border:2px solid var(--edge);box-shadow:0 4px 0 var(--edge),0 10px 20px var(--card-shadow);
  transition:border-color .2s,box-shadow .2s,transform .2s}
.ch-card.is-active{border-color:var(--brand);box-shadow:0 4px 0 var(--brand-edge),0 10px 20px var(--card-shadow)}
.ch-card.is-ai{border-color:var(--violet);box-shadow:0 4px 0 var(--violet-edge),0 10px 20px var(--card-shadow)}
.ch-card.is-ai.is-active{box-shadow:0 4px 0 var(--violet-edge),0 0 0 4px var(--ring),0 10px 20px var(--card-shadow)}
.ch-card.is-check{border-color:var(--check);box-shadow:0 4px 0 var(--check),0 0 0 4px rgba(244,63,94,.22);animation:ch-shake .45s}
.ch-card.is-winner{border-color:var(--gold);box-shadow:0 4px 0 #D9A400,0 0 0 4px rgba(255,207,39,.35)}
@keyframes ch-shake{0%,100%{transform:none}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}
.ch-avatar{position:relative;flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:16px;
  border:2px solid transparent;overflow:hidden}
.ch-avatar img{height:82%;width:auto;pointer-events:none}
.ch-avatar.av-w{background:#F7F2E4;border-color:#DDD2B4;color:#24211E}
.ch-avatar.av-b{background:#3A3550;border-color:#1E1B39;color:#F3ECD8}
.ch-card.is-active .ch-avatar{animation:ch-avatar-pulse 1.6s ease-in-out infinite}
@keyframes ch-avatar-pulse{0%,100%{box-shadow:0 0 0 0 var(--ring)}50%{box-shadow:0 0 0 6px transparent}}
.ch-card-main{flex:1 1 auto;min-width:0}
.ch-card-name{display:flex;align-items:center;flex-wrap:wrap;gap:2px 8px;min-width:0}
.ch-name{font-weight:800;font-size:15px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-chip{display:inline-flex;align-items:center;gap:4px;flex:none;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:800;background:var(--chip);color:var(--text)}
.ch-chip.turn{color:var(--turn);background:var(--easy-bg)}
.ch-chip.check{background:var(--check);color:var(--on-check)}
.ch-chip.win{background:var(--gold);color:var(--brand-ink)}
.ch-chip.draw,.ch-chip.reason{background:var(--chip)}
.ch-chip.stat{color:var(--text-dim)}
.ch-captured{display:flex;align-items:center;height:20px;margin-top:2px}
.ch-captured img{height:18px;width:auto;margin-left:-7px;pointer-events:none;animation:ch-dot-in .25s ease-out}
.ch-captured img:first-child{margin-left:0}
.ch-adv{margin-left:8px;padding:0 8px;border-radius:99px;font-size:12px;line-height:18px;font-weight:900;background:var(--ok);color:#fff;font-variant-numeric:tabular-nums}
.is-dark .ch-adv{color:var(--brand-ink)}
.ch-clock{display:inline-flex;align-items:center;gap:6px;margin-left:auto;flex:none;min-width:84px;justify-content:center;padding:5px 11px;border-radius:12px;
  background:var(--clock-bg);color:var(--clock-fg);font:800 20px var(--font-mono);font-variant-numeric:tabular-nums;
  box-shadow:inset 0 -3px 0 rgba(0,0,0,.18);transition:background .2s}
.ch-clock.is-running{background:var(--brand);color:#fff}
.ch-clock.is-low{background:var(--brand);color:#fff;animation:ch-low .8s ease-in-out infinite}
.ch-clock.is-zero{background:var(--check);color:var(--on-check);animation:none}
@keyframes ch-low{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
.ch-compact .ch-clock{font-size:17px;min-width:72px;padding:3px 8px}
.ch-compact .ch-card{min-height:46px;padding:4px 8px}
.ch-compact .ch-avatar{width:32px;height:32px;font-size:14px}

.ch-mat{position:relative;flex:none;height:10px;border-radius:99px;background:#3A3550;border:2px solid var(--edge-strong);overflow:hidden}
.ch-mat-fill{position:absolute;left:0;top:0;bottom:0;width:var(--share);background:linear-gradient(#FFF9E8,#EFE4C4);transition:width .35s cubic-bezier(.2,.9,.3,1)}
.ch-mat-mid{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--violet);opacity:.8}
.ch-mat.is-flipped .ch-mat-fill{left:auto;right:0}
.ch-mat.is-vertical{width:24px;height:var(--board-px,200px);border:0;border-radius:14px;overflow:visible;background:#1E1B39;box-shadow:0 0 0 2px var(--edge-strong)}
.is-dark .ch-mat.is-vertical{background:#0E0C22}
.ch-mat.is-vertical .ch-mat-fill{border-radius:inherit;background:#fff}
.ch-mat-badge{position:absolute;left:50%;top:100%;transform:translate(-50%,8px);padding:2px 9px;border-radius:99px;background:var(--ok);color:#fff;font-size:13px;font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}
.is-dark .ch-mat-badge{color:var(--brand-ink)}
.ch-mat.is-vertical .ch-mat-fill{left:0;right:0;top:auto;bottom:0;width:auto;height:var(--share)}
.ch-mat.is-vertical.is-flipped .ch-mat-fill{top:0;bottom:auto}
.ch-mat.is-vertical .ch-mat-mid{left:0;right:0;top:50%;bottom:auto;width:auto;height:2px;margin:-1px 0 0}

/* ---------- yurishlar tarixi ---------- */
.ch-moves{background:var(--surface-solid);border:2px solid var(--edge);border-radius:18px;box-shadow:0 4px 0 var(--edge),0 10px 20px var(--card-shadow);overflow:auto;
  font-family:var(--font-mono);font-size:14px;font-weight:700;font-variant-numeric:tabular-nums}
.ch-moves-title{position:sticky;top:0;z-index:1;padding:12px 14px 6px;background:var(--surface-solid);font:900 12px var(--font-ui);letter-spacing:.9px;text-transform:uppercase;color:var(--text)}
.ch-moves-empty{display:block;color:var(--text-dim);font-family:var(--font-ui);padding:14px 12px;text-align:center}
.ch-moves-list{display:flex;flex-direction:column;gap:2px;padding:8px}
.ch-moves-list .ch-move-row{display:grid;grid-template-columns:34px 1fr 1fr;align-items:center;padding:2px 4px;border-radius:10px;animation:ch-in .25s both}
.ch-moves-list .ch-move-row:nth-child(odd){background:var(--stripe)}
.ch-moves-strip{display:flex;align-items:center;gap:12px;white-space:nowrap;overflow-x:auto;overflow-y:hidden;min-height:40px;padding:4px 12px;scrollbar-width:none}
.ch-moves-strip::-webkit-scrollbar{display:none}
.ch-moves-strip .ch-move-row{display:inline-flex;align-items:center;gap:4px;flex:none}
.ch-move-n{color:var(--text-dim)}
.ch-move{padding:2px 8px;border-radius:99px;min-width:2ch}
.ch-move.is-current{background:var(--violet-soft);color:var(--violet);font-weight:900;box-shadow:inset 0 0 0 2px rgba(108,71,255,.35)}
.is-dark .ch-move.is-current,.is-dark button.ch-move.is-current{color:#E4DDFF}
button.ch-move{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:2px 8px;min-height:28px}
button.ch-move:hover{background:var(--chip)}
button.ch-move.is-current{background:var(--violet-soft);color:var(--violet)}

/* ---------- qalin 3D tugmalar ---------- */
.ch-actions{display:flex;gap:5px;width:100%;padding-bottom:4px}
.ch-wide .ch-btn{letter-spacing:-.2px}
.ch-btn{flex:1 1 0;min-width:44px;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 0;
  border-radius:14px;border:2px solid var(--edge-strong);background:var(--surface-solid);color:var(--text);cursor:pointer;
  box-shadow:0 4px 0 var(--edge-strong);font-size:11px;font-weight:800;touch-action:manipulation;
  transition:transform .08s,box-shadow .08s,background .15s,filter .15s}
.ch-btn span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-btn .ch-icon{color:var(--violet)}
.is-dark .ch-btn .ch-icon{color:#CFC4FF}
.ch-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 5px 0 var(--edge-strong);background:var(--violet-soft)}
.ch-btn:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 var(--edge-strong)}
.ch-btn:disabled{background:var(--disabled-bg);color:var(--disabled-fg);border-color:var(--edge);box-shadow:0 4px 0 var(--edge);cursor:not-allowed}
.ch-btn:disabled .ch-icon{color:var(--disabled-fg)}
.ch-btn.is-primary{background:var(--violet);border-color:var(--violet-edge);color:#fff;box-shadow:0 4px 0 var(--violet-edge)}
.ch-btn.is-primary .ch-icon{color:#fff}
.ch-btn.is-primary:hover:not(:disabled){background:#7A59FF;box-shadow:0 5px 0 var(--violet-edge)}
.ch-btn.is-primary:active:not(:disabled){box-shadow:0 1px 0 var(--violet-edge)}
.ch-btn.is-cta{background:var(--brand);border-color:var(--brand-edge);color:#fff;box-shadow:0 4px 0 var(--brand-edge),0 10px 18px rgba(250,79,40,.28)}
.ch-btn.is-cta .ch-icon{color:#fff}
.ch-btn.is-cta:hover:not(:disabled){background:var(--brand-hover);box-shadow:0 5px 0 var(--brand-edge),0 12px 20px rgba(250,79,40,.34)}
.ch-btn.is-cta:active:not(:disabled){box-shadow:0 1px 0 var(--brand-edge)}
.ch-btn[data-act="hint"]:not(:disabled){background:#1F7F3B;border-color:#145A29;color:#fff;box-shadow:0 4px 0 #145A29}
.ch-btn[data-act="hint"]:not(:disabled) .ch-icon{color:#fff}
.ch-btn[data-act="hint"]:not(:disabled):hover{background:#269048}
.ch-btn[data-act="view"] .ch-icon{color:#fff}
.ch-btn.wide{flex:none;flex-direction:row;gap:8px;width:100%;font-size:15px;min-height:50px}
.ch-btn.wide span{overflow:visible}
.ch-btn.is-cta.wide{font-size:18px;font-weight:900}

/* ---------- murabbiy (robot) ---------- */
.ch-coach{position:relative;flex:none;display:flex;align-items:center;gap:6px;min-height:84px;padding:6px 12px 6px 6px;border-radius:20px;
  background:var(--surface-solid);border:2px solid var(--edge);box-shadow:0 4px 0 var(--edge),0 10px 20px var(--card-shadow)}
.ch-coach-art{position:relative;flex:none;width:78px;height:78px;display:flex;align-items:flex-end;justify-content:center}
.ch-blob{position:absolute;left:50%;top:54%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff,var(--violet-soft) 55%,var(--ring));animation:ch-blob 3.6s ease-in-out infinite}
@keyframes ch-blob{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.ch-coach-mascot{position:relative;height:92px;width:auto;margin-bottom:-6px;animation:ch-bob-s 3s ease-in-out infinite}
@keyframes ch-bob-s{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.ch-bubble{position:relative;flex:1 1 auto;min-width:0;padding:10px 14px;border-radius:16px;background:var(--violet-soft);font-size:15px;font-weight:800;line-height:1.25;
  animation:ch-bubble .38s cubic-bezier(.2,1.5,.4,1)}
.ch-bubble::before{content:'';position:absolute;left:-7px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:0;border-right-color:var(--violet-soft)}
.ch-coach.tone-check .ch-bubble{background:rgba(244,63,94,.14)}
.ch-coach.tone-check .ch-bubble::before{border-right-color:rgba(244,63,94,.14)}
@keyframes ch-bubble{from{opacity:0;transform:scale(.9) translateX(-6px)}to{opacity:1;transform:none}}

.ch-tall .ch-coach{min-height:58px;padding:3px 10px 3px 4px;border-radius:16px}
.ch-tall .ch-coach-art{width:54px;height:54px}
.ch-tall .ch-blob{width:46px;height:46px;margin:-23px 0 0 -23px}
.ch-tall .ch-coach-mascot{height:64px;margin-bottom:-4px}
.ch-tall .ch-bubble{font-size:14px;padding:7px 12px}

/* ---------- oynalar ---------- */
.ch-overlay{position:absolute;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--overlay);
  -webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:ch-fade .2s}
.ch-dialog{position:relative;width:min(100%,380px);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:22px 20px 20px;
  background:var(--surface-solid);border:2px solid var(--edge);border-radius:26px;box-shadow:0 7px 0 var(--edge),0 30px 60px var(--shadow);
  animation:ch-rise .28s cubic-bezier(.2,1.4,.4,1)}
.ch-dialog-icon{align-self:center;flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:var(--violet-soft);color:var(--violet);box-shadow:inset 0 0 0 3px rgba(108,71,255,.16)}
.ch-dialog-icon.tone-orange{background:rgba(250,79,40,.13);color:var(--brand);box-shadow:inset 0 0 0 3px rgba(250,79,40,.2)}
.ch-dialog-title{margin:0;font-size:21px;line-height:1.2;font-weight:900;text-align:center}
.ch-dialog-body{margin:0;text-align:center;color:var(--text-dim);font-size:14px}
.ch-over{align-items:center;text-align:center;overflow-x:hidden}
.ch-over-hero{position:relative;flex:none;width:100%;height:124px;display:flex;align-items:flex-end;justify-content:center}
.ch-over-hero .ch-blob.big{width:128px;height:128px;margin:-64px 0 0 -64px;top:52%}
.ch-over-mascot{position:relative;width:auto;height:116px;max-height:124px;object-fit:contain;animation:ch-over-pop .6s cubic-bezier(.2,1.5,.4,1) both,ch-bob-s 3s .6s ease-in-out infinite}
.ch-over.tone-lose .ch-over-mascot{animation:ch-over-pop .5s ease-out both}
@keyframes ch-over-pop{from{opacity:0;transform:translateY(30px) scale(.7)}to{opacity:1;transform:none}}
.ch-over-trophy{position:absolute;right:calc(50% - 124px);bottom:0;height:70px;width:auto;filter:drop-shadow(0 6px 6px rgba(60,40,120,.3));animation:ch-trophy .7s .35s cubic-bezier(.2,1.6,.4,1) both}
.ch-over-coin{position:absolute;left:calc(50% - 118px);top:8px;height:42px;width:auto;filter:drop-shadow(0 5px 5px rgba(60,40,120,.3));animation:ch-trophy .7s .55s cubic-bezier(.2,1.6,.4,1) both,ch-bob 3.2s 1.3s ease-in-out infinite}
@keyframes ch-trophy{from{opacity:0;transform:scale(.2) rotate(-40deg)}to{opacity:1;transform:none}}
.ch-pause-mascot{height:104px}
.ch-stars{display:flex;justify-content:center;gap:6px;margin-top:-2px}
.ch-star{display:inline-flex;transform-origin:50% 60%}
.ch-star:nth-child(2){margin-top:-8px}
.ch-star:not(.is-on){filter:grayscale(1) opacity(.3)}
.ch-star.is-on{animation:ch-star .55s calc(.3s + var(--i) * .16s) cubic-bezier(.2,1.8,.4,1) both;filter:drop-shadow(0 3px 3px rgba(217,164,0,.45))}
@keyframes ch-star{from{opacity:0;transform:scale(0) rotate(-120deg)}to{opacity:1;transform:none}}
.ch-over.tone-lose .ch-dialog-title{color:var(--text)}
.ch-confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5;border-radius:inherit}
.ch-confetti i{position:absolute;left:50%;top:26%;width:8px;height:14px;border-radius:2px;background:var(--c);opacity:0;animation:ch-conf 1.9s var(--d) cubic-bezier(.2,.7,.3,1) forwards}
@keyframes ch-conf{0%{opacity:0;transform:translate(0,0) rotate(0)}8%{opacity:1}55%{transform:translate(var(--x),var(--y)) rotate(var(--r))}100%{opacity:0;transform:translate(calc(var(--x) * 1.3),var(--g)) rotate(calc(var(--r) * 1.6))}}
.ch-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.ch-chips .ch-chip{font-size:13px;padding:4px 12px}
.ch-stats{display:flex;gap:10px;width:100%}
.ch-stat{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px;border-radius:16px;background:var(--surface-2);border:2px solid var(--edge)}
.ch-stat-k{font-size:11px;font-weight:800;color:var(--text-dim);letter-spacing:.6px;text-transform:uppercase}
.ch-stat-v{font-size:26px;line-height:1.1;font-weight:900;font-variant-numeric:tabular-nums}
.ch-over-row{display:flex;gap:10px;width:100%}
.ch-over-row .ch-btn.wide{flex:1 1 0;width:auto;font-size:14px;padding:0 8px}
.ch-themes{display:flex;gap:8px}
.ch-ui-themes{display:flex;gap:8px}
.ch-ui-themes .ch-time{flex:1 1 0;min-height:44px}
.ch-theme{flex:1 1 0;min-height:44px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px;border-radius:14px;
  border:2px solid var(--edge);background:var(--surface-2);cursor:pointer;font-size:12px;font-weight:800;box-shadow:0 3px 0 var(--edge);transition:transform .08s,box-shadow .08s}
.ch-theme:active{transform:translateY(2px);box-shadow:0 1px 0 var(--edge)}
.ch-theme.is-on{border-color:var(--violet);box-shadow:0 3px 0 var(--violet-edge);background:var(--violet-soft)}
.ch-swatch{width:44px;height:44px;border-radius:10px;background:conic-gradient(var(--a) 25%,var(--b) 0 50%,var(--a) 0 75%,var(--b) 0);box-shadow:inset 0 0 0 2px rgba(0,0,0,.12)}

/* ---------- kirish ekrani ---------- */
.ch-setup{position:absolute;inset:0;z-index:1;overflow-x:hidden;overflow-y:auto;display:flex;flex-direction:column;padding:clamp(10px,2.2vh,24px) clamp(12px,3vw,44px)}
.ch-setup-card{width:100%;max-width:1440px;margin:0 auto;flex:1 0 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,1.9vh,20px)}
.ch-setup-card>*{animation:ch-in .5s both cubic-bezier(.2,.9,.3,1)}
.ch-setup-card>:nth-child(2){animation-delay:.07s}
.ch-setup-card>:nth-child(3){animation-delay:.14s}
.ch-setup-card>:nth-child(4){animation-delay:.2s}
.ch-topbar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.ch-topbar-left{display:flex;align-items:center;gap:10px}
.ch-topbar-right{display:flex;align-items:center;justify-content:flex-end;gap:10px}
.ch-btn.ch-exit{flex:none;flex-direction:row;gap:6px;min-height:46px;padding:0 16px;font-size:13px}
.ch-titleblock{display:flex;align-items:center;justify-content:center;gap:12px}
.ch-setup-mascot{flex:none;width:auto;height:clamp(48px,9vh,92px);animation:ch-bob-s 3.2s ease-in-out infinite}
.ch-setup-title{margin:0;font-size:clamp(28px,5.4vh,52px);line-height:1;font-weight:900;letter-spacing:1px;text-shadow:0 3px 0 rgba(108,71,255,.22)}
.ch-setup-sub{margin:5px 0 0;color:var(--text-dim);font-size:clamp(12px,1.6vh,14px);font-weight:700}

.ch-modes{display:grid;grid-template-columns:1fr 1fr;gap:clamp(10px,2vw,26px);flex:1 1 0;min-height:clamp(110px,24vh,360px);max-height:clamp(220px,50vh,520px)}
.ch-seg-btn{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;min-height:0;min-width:0;
  padding:clamp(10px,2vh,22px);border-radius:28px;border:2px solid var(--edge);background:var(--surface-solid);color:var(--text);cursor:pointer;
  text-align:center;touch-action:manipulation;box-shadow:0 6px 0 var(--edge),0 16px 28px var(--card-shadow);
  transition:transform .15s,border-color .15s,box-shadow .15s,background .2s;overflow:hidden}
.ch-seg-btn:hover{transform:translateY(-3px)}
.ch-seg-btn:active{transform:translateY(3px);box-shadow:0 2px 0 var(--edge)}
.ch-seg-btn.is-on{border-color:var(--brand);box-shadow:0 6px 0 var(--brand-edge),0 18px 30px rgba(250,79,40,.2)}
.ch-mode-art{position:relative;flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.ch-mode-art img{height:100%;width:auto;max-width:48%;object-fit:contain;filter:drop-shadow(0 9px 7px var(--shadow))}
.ch-mode-art .k1{transform:rotate(-13deg);margin-right:-7%}
.ch-mode-art .k2{transform:rotate(13deg);margin-left:-7%}
.ch-seg-btn.is-on .ch-mode-art .k1,.ch-seg-btn.is-on .ch-mode-art .k2{animation:ch-wiggle 2.4s ease-in-out infinite}
.ch-mode-art .k1,.ch-mode-art .k2{height:92%}
@keyframes ch-wiggle{0%,100%{rotate:0deg}50%{rotate:3deg}}
.ch-mode-art .ch-vs{flex:none;margin:0 clamp(4px,1.4vw,16px);font-size:clamp(20px,4.2vh,40px);font-weight:900;font-style:italic;color:var(--brand);text-shadow:0 3px 0 rgba(250,79,40,.2)}
.ch-spark{position:absolute;width:clamp(12px,2.2vh,22px);height:auto;fill:#FFC53D;filter:drop-shadow(0 2px 2px rgba(217,164,0,.4));pointer-events:none;animation:ch-twinkle 2.6s ease-in-out infinite}
.ch-spark.s1{left:24%;top:30%}
.ch-spark.s2{right:22%;top:24%;width:clamp(9px,1.6vh,16px);animation-delay:-.9s}
.ch-spark.s3{right:30%;bottom:34%;animation-delay:-1.7s}
@keyframes ch-twinkle{0%,100%{transform:scale(.7) rotate(0);opacity:.7}50%{transform:scale(1.15) rotate(20deg);opacity:1}}
.ch-mode-title{font-size:clamp(16px,2.8vh,26px);font-weight:900;line-height:1.1}
.ch-mode-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.ch-mode-chip{padding:3px 11px;border-radius:99px;background:var(--chip);font-size:12px;font-weight:800;color:var(--text-dim)}
.ch-mode-chip.lv-easy{color:var(--easy);background:var(--easy-bg)}
.ch-mode-chip.lv-normal{color:var(--normal);background:var(--normal-bg)}
.ch-mode-chip.lv-hard{color:var(--hard);background:var(--hard-bg)}
.ch-mode-check{position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:50%;background:var(--brand);color:#fff;display:none;align-items:center;justify-content:center;box-shadow:0 3px 0 var(--brand-edge)}
.ch-seg-btn.is-on .ch-mode-check{display:flex;animation:ch-over-pop .35s cubic-bezier(.2,1.8,.4,1)}

.ch-panel{display:grid;grid-template-columns:1fr;gap:clamp(10px,1.6vw,22px);padding:clamp(12px,2vh,20px) clamp(14px,1.8vw,26px);
  border-radius:26px;background:var(--surface-solid);border:2px solid var(--edge);box-shadow:0 6px 0 var(--edge),0 16px 28px var(--card-shadow)}
.is-wide .ch-panel{align-items:stretch}
.is-wide .ch-panel.is-pvp{grid-template-columns:1.15fr 1.2fr 1fr minmax(210px,.8fr)}
.is-wide .ch-panel.is-pvc{grid-template-columns:1fr 1.2fr 1.1fr minmax(210px,.8fr)}
.is-wide .ch-panel>.ch-group+.ch-group,.is-wide .ch-panel>.ch-setup-actions{border-left:2px solid var(--edge);padding-left:clamp(10px,1.4vw,22px)}
.is-wide .ch-panel>.ch-setup-actions{border-left:0;padding-left:0}
.ch-group{display:flex;flex-direction:column;gap:8px;min-width:0}
.ch-label{font-size:12px;font-weight:900;color:var(--text-dim);letter-spacing:.9px;text-transform:uppercase}
.ch-field{display:flex;align-items:center;gap:10px}
.ch-input{flex:1 1 auto;min-width:0;min-height:46px;padding:0 14px;border-radius:14px;border:2px solid var(--edge-strong);
  background:var(--surface-2);color:var(--text);font:700 16px var(--font-ui);-webkit-user-select:text;user-select:text;transition:border-color .15s,box-shadow .15s}
.ch-input:focus{border-color:var(--violet);box-shadow:0 0 0 4px var(--ring);outline:none}
.ch-input::placeholder{color:var(--text-dim);font-weight:600}
.ch-times{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px}
.ch-time,.ch-color-btn,.ch-level-btn{border:2px solid var(--edge-strong);background:var(--surface-solid);color:var(--text);cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 var(--edge-strong);transition:transform .08s,box-shadow .08s,background .15s,border-color .15s}
.ch-time:hover,.ch-color-btn:hover,.ch-level-btn:hover{background:var(--violet-soft)}
.ch-time:active,.ch-color-btn:active,.ch-level-btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--edge-strong)}
.ch-time{min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px;border-radius:14px}
.ch-time strong{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums}
.ch-time span{font-size:11px;color:var(--text-dim);font-weight:700}
.ch-time.is-on{background:var(--brand-soft);border-color:var(--brand);box-shadow:0 4px 0 rgba(250,79,40,.5);color:var(--text)}
.ch-time.is-on:active{box-shadow:0 1px 0 rgba(250,79,40,.5)}
.ch-switch{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px;padding:8px 14px;border-radius:16px;
  border:2px solid var(--edge-strong);background:var(--surface-2);cursor:pointer;text-align:left;touch-action:manipulation;box-shadow:0 4px 0 var(--edge-strong);
  transition:transform .08s,box-shadow .08s}
.ch-switch:active{transform:translateY(3px);box-shadow:0 1px 0 var(--edge-strong)}
.ch-switch-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.ch-switch-text strong{font-size:14px;font-weight:800}
.ch-switch-text span{font-size:12px;color:var(--text-dim);font-weight:600}
.ch-knob{flex:none;position:relative;width:48px;height:28px;border-radius:99px;background:var(--knob-off);transition:background .2s}
.ch-knob::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 2px 3px rgba(0,0,0,.3);transition:transform .2s cubic-bezier(.2,1.4,.4,1)}
.ch-switch.is-on .ch-knob{background:var(--brand)}
.ch-switch.is-on .ch-knob::after{transform:translateX(20px)}
.ch-start{flex:1 1 auto;min-height:60px;font-size:clamp(18px,2.8vh,22px);font-weight:900;border-radius:18px;animation:ch-cta 2.6s ease-in-out infinite}
.ch-start:hover:not(:disabled){animation:none}
@keyframes ch-cta{0%,100%{box-shadow:0 5px 0 var(--brand-edge),0 12px 20px rgba(250,79,40,.3),0 0 0 0 rgba(250,79,40,.35)}50%{box-shadow:0 5px 0 var(--brand-edge),0 12px 20px rgba(250,79,40,.3),0 0 0 9px rgba(250,79,40,0)}}
.ch-setup-actions{display:flex;flex-direction:column;justify-content:flex-end;gap:10px}
.ch-setup:not(.is-wide) .ch-setup-actions{position:sticky;bottom:0;z-index:2;padding:10px 0 6px;background:linear-gradient(to bottom,transparent,var(--stage-bg) 28%)}
.ch-pending-row,.ch-others .ch-pending-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 12px;
  border-radius:14px;background:var(--surface-solid);border:2px solid var(--edge);font-size:13px}
.ch-others{display:flex;flex-direction:column;gap:6px;width:100%}
.ch-pending-text{color:var(--text-dim)}

/* qiyinlik qatorlari, rang tanlash */
.ch-levels{display:flex;flex-direction:column;gap:9px}
.ch-level-btn{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;padding:6px 14px;border-radius:16px;text-align:left}
.ch-level-btn strong{font-size:15px;font-weight:900}
.ch-level-btn span{font-size:12px;color:var(--text-dim);font-weight:700}
.ch-level-btn.is-on{color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.32)}
.ch-level-btn.is-on span{color:inherit}
.is-dark .ch-level-btn.is-on{color:var(--brand-ink)}
.ch-level-btn.lv-easy.is-on{border-color:var(--easy);background:var(--easy)}
.ch-level-btn.lv-normal.is-on{border-color:var(--normal);background:var(--normal)}
.ch-level-btn.lv-hard.is-on{border-color:var(--hard);background:var(--hard)}
.is-wide .ch-levels{flex-direction:row}
.is-wide .ch-level-btn{flex:1 1 0;justify-content:center;min-height:56px}
.is-wide .ch-level-btn span{display:none}
.ch-level-btn:active{transform:translateY(3px)}
.ch-colors{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ch-colors{grid-template-columns:repeat(3,1fr) auto;align-items:center}
.ch-color-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:76px;padding:0;border:0;background:transparent;box-shadow:none;font-size:12px;font-weight:800}
.ch-color-btn:hover,.ch-color-btn:active{background:transparent;transform:none;box-shadow:none}
.ch-color-tile{display:flex;align-items:center;justify-content:center;width:100%;max-width:64px;height:56px;border-radius:14px;border:2px solid var(--edge-strong);box-shadow:0 4px 0 var(--edge-strong);transition:transform .08s,box-shadow .08s,border-color .15s}
.ch-color-btn:active .ch-color-tile{transform:translateY(3px);box-shadow:0 1px 0 var(--edge-strong)}
.ch-color-btn[data-color="w"] .ch-color-tile{background:#F7F2E4}
.ch-color-btn[data-color="r"] .ch-color-tile{background:var(--surface-2)}
.ch-color-btn[data-color="b"] .ch-color-tile{background:#1E1B39}
.ch-color-tile img{height:42px;width:auto;filter:drop-shadow(0 3px 2px rgba(20,10,70,.3))}
.ch-color-q{font-size:30px;line-height:1;font-weight:900;color:var(--text-dim)}
.ch-color-btn.is-on .ch-color-tile{border-color:var(--brand);box-shadow:0 4px 0 rgba(250,79,40,.55)}
.ch-color-btn.is-on .ch-color-name{color:var(--brand)}
.ch-color-name{color:var(--text-dim)}
.is-dark .ch-color-btn.is-on .ch-color-name{color:var(--salmon-ink,#FF8B71)}

/* "3D | 2D" segmentli tanlagich */
.ch-seg2{display:inline-flex;gap:2px;padding:3px;border-radius:14px;background:var(--surface-2);border:2px solid var(--edge)}
.ch-seg2-btn{min-width:48px;min-height:40px;padding:0 12px;border:0;border-radius:11px;background:transparent;color:var(--text-dim);font-weight:900;font-size:14px;cursor:pointer;touch-action:manipulation;transition:background .15s,color .15s,box-shadow .08s}
.ch-seg2-btn.is-on{background:var(--violet);color:#fff;box-shadow:0 3px 0 var(--violet-edge)}
.ch-seg2-btn:not(.is-on):hover{background:var(--violet-soft)}
.ch-flipgroup{justify-content:space-between;gap:10px}
.ch-flipgroup .ch-seg2{align-self:flex-start}
.ch-dialog>.ch-seg2{align-self:flex-start}

/* tor ekran: kartalar ixcham (rasm chapda, nom o'ngda), bo'limlar ketma-ket */
.ch-setup:not(.is-wide) .ch-modes{flex:none;min-height:0;max-height:none;gap:8px}
.ch-setup:not(.is-wide) .ch-seg-btn{flex-direction:row;justify-content:flex-start;gap:8px;padding:8px 10px;border-radius:20px;text-align:left}
.ch-setup:not(.is-wide) .ch-mode-art{flex:none;width:58px;height:50px;background:none}
.ch-setup:not(.is-wide) .ch-mode-art img{max-width:none;height:46px}
.ch-setup:not(.is-wide) .ch-mode-art .ch-vs{display:none}
.ch-setup:not(.is-wide) .ch-mode-art .k2{display:none}
.ch-setup:not(.is-wide) .ch-seg-btn[data-mode="pvc"] .ch-mode-art>img:first-child{display:none}
.ch-setup:not(.is-wide) .ch-mode-title{min-width:0;overflow-wrap:anywhere}
.ch-setup:not(.is-wide) .ch-mode-chips{display:none}
.ch-setup:not(.is-wide) .ch-spark{display:none}
.ch-setup:not(.is-wide) .ch-mode-title{font-size:14px}
.ch-setup:not(.is-wide) .ch-mode-check{display:none}
.ch-setup:not(.is-wide) .ch-setup-mascot{height:52px}
.ch-setup:not(.is-wide) .ch-setup-title{font-size:27px}
.ch-setup:not(.is-wide) .ch-topbar{grid-template-columns:auto 1fr}
.ch-setup:not(.is-wide) .ch-titleblock{grid-column:1/-1;grid-row:2;justify-content:flex-start}
.ch-setup.is-short .ch-titleblock{display:none}

.ch-level{flex:none;margin-right:8px;padding:0 8px;border-radius:99px;border:1.5px solid currentColor;font-size:11px;line-height:16px;font-weight:900}
.lv-easy .ch-level,.lv-easy .av-ai{color:var(--easy)}
.lv-normal .ch-level,.lv-normal .av-ai{color:var(--normal)}
.lv-hard .ch-level,.lv-hard .av-ai{color:var(--hard)}
.ch-avatar.av-ai{background:var(--violet-soft);border-color:currentColor;font-size:13px;letter-spacing:.5px}
.ch-avatar.av-ai .ch-mascot{position:absolute;left:50%;top:6%;width:150%;height:auto;transform:translateX(-50%)}
.ch-av-txt{display:none;font-weight:900;font-size:14px;letter-spacing:.5px}
.ch-wide .ch-card{min-height:76px;padding:8px 14px}
.ch-wide .ch-avatar{width:56px;height:56px}
.ch-wide .ch-name{font-size:17px}
.ch-mascot{display:block;pointer-events:none;-webkit-user-drag:none;animation:ch-fade .18s ease-out}
.ch-help-head{display:flex;align-items:center;gap:12px}
.ch-help-head .ch-dialog-title{text-align:left}
.ch-help-mascot{flex:none;width:auto;height:76px;object-fit:contain;animation:ch-bob-s 3s ease-in-out infinite}
.ch-help{max-height:100%}
.ch-help-list{margin:0;padding:0;list-style:none;counter-reset:ch-h;display:flex;flex-direction:column;gap:8px;color:var(--text);font-size:14px;line-height:1.35;font-weight:600;overflow:auto;-webkit-user-select:text;user-select:text}
.ch-help-list li{counter-increment:ch-h;position:relative;padding:9px 12px 9px 50px;background:var(--surface-2);border:2px solid var(--edge);border-radius:14px}
.ch-help-list li::before{content:counter(ch-h);position:absolute;left:10px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;background:var(--violet);color:#fff;
  font-weight:900;font-size:14px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 var(--violet-edge)}
.ch-toast{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:45;max-width:calc(100% - 20px);display:flex;justify-content:center;
  padding:4px;border-radius:16px;background:var(--surface-solid);border:2px solid var(--edge);box-shadow:0 6px 20px var(--shadow)}
.ch-card.is-ai.is-check{border-color:var(--check)}
.ch-chip.think{color:var(--text);background:var(--chip)}
.ch-dots{display:inline-flex;gap:3px;margin-left:2px}
.ch-dots i{width:4px;height:4px;border-radius:50%;background:currentColor;animation:ch-dot 1s infinite ease-in-out}
.ch-dots i:nth-child(2){animation-delay:.15s}
.ch-dots i:nth-child(3){animation-delay:.3s}
@keyframes ch-dot{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}

/* ---------- saqlash holati ---------- */
.ch-save{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:800;background:var(--chip);color:var(--text-dim)}
.ch-save.is-queued{color:var(--warn);background:rgba(245,158,11,.14)}
.ch-save.is-saved{color:var(--ok);background:var(--easy-bg)}
.ch-save.is-error{color:var(--text);background:rgba(244,63,94,.16);border-radius:14px;padding:4px 4px 4px 10px;box-shadow:inset 0 0 0 1.5px var(--check)}
.ch-retry{min-height:44px;padding:0 12px;border-radius:12px;border:2px solid var(--check);background:transparent;cursor:pointer;font-weight:800;font-size:12px}
.ch-retry:hover{background:rgba(244,63,94,.2)}
.ch-spin-lg{width:20px;height:20px;border-width:3px}
.ch-spin{width:12px;height:12px;border-radius:50%;border:2px solid var(--text-dim);border-top-color:transparent;animation:ch-rot .8s linear infinite}
@keyframes ch-rot{to{transform:rotate(360deg)}}
.ch-dot-color{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #DDD2B4}
.ch-dot-color.av-w{background:#F7F2E4}
.ch-dot-color.av-b{background:#3A3550;border-color:#1E1B39}

@media (max-height:560px){.ch-stars{display:none}.ch-over-hero{height:96px}.ch-over-mascot{height:90px}}
@media (prefers-reduced-motion:reduce){
  .ch-spin{animation:none}
  .ch-hint,.ch-mascot,.ch-dot,.ch-ring,.ch-bubble,.ch-overlay{animation:none}
  .ch-dots i{animation:none;opacity:.7}
  .ch-knob,.ch-knob::after{transition:none}
  .ch-glow{animation:none;opacity:.85}
  .ch-dialog,.ch-board,.ch-side,.ch-gbar,.ch-promo,.ch-setup-card>*,.ch-main>.ch-col,.ch-tall .ch-slot,.ch-moves-list .ch-move-row,.ch-captured img{animation:none}
  .ch-mat-fill,.ch-card,.ch-btn,.ch-round,.ch-icon-btn,.ch-seg-btn,.ch-piece{transition:none}
  .ch-bg-piece,.ch-blob,.ch-coach-mascot,.ch-setup-mascot,.ch-help-mascot,.ch-mode-deco,.ch-start,.ch-over-mascot,.ch-over-trophy,.ch-over-coin,
  .ch-star.is-on,.ch-card.is-active .ch-avatar,.ch-clock.is-low,.ch-card.is-check,.ch-sq.is-cap::after,.ch-seg-btn.is-on .ch-mode-art img,.ch-mode-check{animation:none}
  .ch-confetti{display:none}
}
` + ORIGINS_CSS + PROFILE_CSS + PERSONALIZATION_CSS + CHECKMATE_CSS;
