// Butun CSS — faqat `.chess-app` ildizi ichida (CLAUDE.md qoida 7: html/body/#root/button/* uchun global qoida yo'q).
// Ranglar/radiuslar tokenlardan (src/ui/theme.js -> CSS o'zgaruvchilar). Animatsiya nomlari `ch-` bilan boshlanadi.

export const CSS = `
.chess-app{position:relative;width:100%;height:100%;min-height:0;overflow:hidden;box-sizing:border-box;
  background:linear-gradient(155deg,var(--stage-bg) 0%,var(--stage-bg2) 100%);
  color:var(--text);font-family:var(--font-ui);font-size:14px;line-height:1.25;
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
.chess-app *,.chess-app *::before,.chess-app *::after{box-sizing:border-box}
.chess-app button{font:inherit;color:inherit;margin:0}
.chess-app :focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.ch-bg{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;
  background:radial-gradient(60% 55% at 90% 6%,var(--blob-a),transparent 70%),radial-gradient(55% 50% at 4% 98%,var(--blob-b),transparent 70%)}
.ch-bg::before{content:'';position:absolute;inset:-6%;background:conic-gradient(var(--deco) 25%,transparent 0 50%,var(--deco) 0 75%,transparent 0) 0 0/88px 88px;
  -webkit-mask-image:radial-gradient(80% 72% at 50% 46%,transparent 40%,#000 100%);mask-image:radial-gradient(80% 72% at 50% 46%,transparent 40%,#000 100%)}
.ch-bg-piece{position:absolute;width:auto;opacity:var(--deco-piece);filter:saturate(.85)}
.ch-bg-piece.p1{left:-1%;bottom:-5%;height:46%;transform:rotate(-9deg)}
.ch-bg-piece.p2{right:-1%;top:-3%;height:42%;transform:rotate(11deg)}
.ch-bg-piece.p3{right:15%;bottom:-8%;height:30%;transform:rotate(-5deg)}
.ch-bg.is-game .ch-bg-piece{display:none}
.chess-app .ch-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* ---------- maket ---------- */
.ch-stage{position:absolute;inset:0;z-index:1;display:flex;padding:8px 10px;gap:16px}
.ch-main{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;min-height:0;width:100%}
.ch-main>.ch-col{width:var(--col,100%);flex:none}
.ch-slot{flex:1 1 0;min-height:0;min-width:0;width:100%;display:flex;align-items:center;justify-content:center;gap:10px}
.ch-wide .ch-stage{padding:14px 18px}
.ch-wide .ch-main{flex:1 1 0;width:auto}
.ch-side{flex:none;width:clamp(280px,32%,380px);display:flex;flex-direction:column;gap:10px;min-height:0}
.ch-side .ch-moves{flex:1 1 0;min-height:0}

/* ---------- taxta ---------- */
.ch-board{--frame:4px;position:relative;flex:none;padding:var(--frame);background:var(--board-frame);border-radius:10px;
  box-shadow:0 10px 30px var(--shadow),inset 0 0 0 1px rgba(255,255,255,.07)}
.theme-cyber{box-shadow:0 0 0 1px var(--board-accent),0 0 24px rgba(0,212,255,.18),0 10px 30px rgba(0,0,0,.5)}
.ch-grid{position:relative;display:grid;grid-template-columns:repeat(8,var(--sq));grid-template-rows:repeat(8,var(--sq));touch-action:none;outline:none}
.ch-row{display:contents}
.ch-sq{position:relative;width:var(--sq);height:var(--sq);display:flex;align-items:center;justify-content:center;outline:none;
  background-color:var(--sq-light);background-image:var(--tex-light,none);background-size:100% 100%}
.ch-sq.is-dark{background-color:var(--sq-dark);background-image:var(--tex-dark,none)}
.theme-cyber .ch-sq{box-shadow:inset 0 0 0 .5px rgba(0,212,255,.12)}
.ch-sq::before{content:'';position:absolute;inset:0;pointer-events:none}
.ch-sq.is-last::before{background:var(--last-move)}
.ch-sq.is-capture::before{background:rgba(245,158,11,.28)}
.ch-sq.is-selected::before{background:rgba(163,230,53,.38);box-shadow:inset 0 0 0 3px var(--legal)}
.ch-sq:focus-visible{outline:3px solid var(--focus);outline-offset:-3px;z-index:6}
@media (hover:hover){
  .ch-sq.is-own{cursor:grab}
  .ch-sq.is-target:hover::before,.ch-sq.is-capture:hover::before{background:rgba(163,230,53,.32)}
  .ch-sq.is-target,.ch-sq.is-capture{cursor:pointer}
}
.ch-piece{position:relative;z-index:2;height:90%;width:auto;pointer-events:none;-webkit-user-drag:none;
  filter:drop-shadow(0 2px 1.5px rgba(0,0,0,.35))}
.ch-sq.is-drag-src .ch-piece{opacity:.3}
.ch-ghost{position:absolute;left:0;top:0;z-index:20;height:calc(var(--sq)*.98);width:auto;pointer-events:none;will-change:transform;
  filter:drop-shadow(0 8px 6px rgba(0,0,0,.4))}
.ch-sq.is-hint::before{background:rgba(163,230,53,.28);box-shadow:inset 0 0 0 3px var(--legal)}
.ch-hint{position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none;animation:ch-fade .2s ease-out}
.ch-hint line{stroke:var(--legal);stroke-width:.16;stroke-linecap:round;opacity:.92}
.ch-hint polygon{fill:var(--legal);opacity:.92}
@keyframes ch-fade{from{opacity:0}to{opacity:1}}
.ch-dot{position:absolute;z-index:3;width:30%;height:30%;border-radius:50%;background:var(--legal);opacity:.8;box-shadow:0 0 0 2px rgba(0,0,0,.2)}
.ch-ring{position:absolute;z-index:3;inset:5%;border-radius:50%;border:max(3px,calc(var(--sq)*.08)) solid var(--capture);opacity:.95;pointer-events:none}
.ch-glow{position:absolute;inset:0;z-index:1;pointer-events:none;
  background:radial-gradient(circle,rgba(244,63,94,.95) 0%,rgba(244,63,94,.55) 46%,rgba(244,63,94,0) 74%);animation:ch-pulse 1.2s ease-in-out infinite}
@keyframes ch-pulse{0%,100%{opacity:.65;transform:scale(.92)}50%{opacity:1;transform:scale(1.06)}}
.ch-coord{position:absolute;z-index:4;font-size:max(9px,calc(var(--sq)*.2));font-weight:700;line-height:1;pointer-events:none}
.ch-rank{top:3px;left:4px}
.ch-file{bottom:2px;right:4px}
.ch-sq.is-light .ch-coord{color:var(--coord-on-light)}
.ch-sq.is-dark .ch-coord{color:var(--coord-on-dark)}

/* ---------- promotion ---------- */
.ch-promo-layer{position:absolute;inset:0;z-index:30;background:var(--overlay);border-radius:10px}
.ch-promo{position:absolute;display:flex;flex-direction:column;background:var(--surface-solid);border:1px solid var(--stroke);
  border-radius:12px;overflow:hidden;box-shadow:0 8px 24px var(--shadow)}
.ch-promo.up{flex-direction:column-reverse}
.ch-promo-btn{width:100%;height:var(--btn);display:flex;align-items:center;justify-content:center;padding:4px;border:0;background:transparent;cursor:pointer}
.ch-promo-btn img{height:86%;width:auto;pointer-events:none}
.ch-promo-btn:hover,.ch-promo-btn:focus-visible{background:var(--brand-pressed);outline-offset:-3px}

/* ---------- HUD ---------- */
.ch-card{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 10px;border-radius:var(--radius);
  background:var(--surface);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1.5px solid var(--stroke);
  box-shadow:0 2px 10px var(--card-shadow);transition:border-color .2s,box-shadow .2s}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.ch-card{background:var(--surface-solid)}}
.ch-card.is-active{border-color:var(--turn);box-shadow:0 0 14px rgba(52,211,153,.18)}
.ch-card.is-check{border-color:var(--check);box-shadow:0 0 14px rgba(244,63,94,.28)}
.ch-avatar{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;border:2px solid transparent}
.ch-avatar.av-w{background:#F3ECD8;color:#24211E}
.ch-avatar.av-b{background:#24211E;color:#F3ECD8;border-color:#F3ECD8}
.ch-card-main{flex:1 1 auto;min-width:0}
.ch-card-name{display:flex;align-items:center;gap:8px;min-width:0}
.ch-name{font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-chip{display:inline-flex;align-items:center;gap:4px;flex:none;padding:2px 8px;border-radius:99px;font-size:12px;font-weight:700;background:var(--chip);color:var(--text)}
.ch-chip.turn{color:var(--turn);background:rgba(52,211,153,.14)}
.ch-chip.check{background:var(--check);color:var(--on-check)}
.ch-chip.win{background:var(--gold);color:var(--brand-ink)}
.ch-chip.draw,.ch-chip.reason{background:var(--chip)}
.ch-chip.stat{color:var(--text-dim)}
.ch-captured{display:flex;align-items:center;height:20px;margin-top:2px}
.ch-captured img{height:18px;width:auto;margin-left:-7px;pointer-events:none}
.ch-captured img:first-child{margin-left:0}
.ch-adv{margin-left:6px;font-size:12px;font-weight:700;color:var(--text-dim);font-variant-numeric:tabular-nums}
.ch-clock{margin-left:auto;flex:none;min-width:64px;text-align:right;font:700 22px var(--font-mono);font-variant-numeric:tabular-nums;color:var(--text-dim)}
.ch-clock.is-running{color:var(--text)}
.ch-clock.is-low{color:var(--check)}
.ch-clock.is-zero{color:var(--check);opacity:.8}
.ch-compact .ch-clock{font-size:18px}
.ch-compact .ch-card{min-height:44px;padding:4px 8px}
.ch-compact .ch-avatar{width:30px;height:30px;font-size:14px}

.ch-mat{position:relative;flex:none;height:8px;border-radius:99px;background:#3A3F55;box-shadow:inset 0 0 0 1px rgba(31,36,55,.4);overflow:hidden}
.ch-mat-fill{position:absolute;left:0;top:0;bottom:0;width:var(--share);background:#F3ECD8;transition:width .3s}
.ch-mat-mid{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--stage-bg);opacity:.55}
.ch-mat.is-flipped .ch-mat-fill{left:auto;right:0}
.ch-mat.is-vertical{width:10px;height:var(--board-px,200px)}
.ch-mat.is-vertical .ch-mat-fill{left:0;right:0;top:auto;bottom:0;width:auto;height:var(--share)}
.ch-mat.is-vertical.is-flipped .ch-mat-fill{top:0;bottom:auto}
.ch-mat.is-vertical .ch-mat-mid{left:0;right:0;top:50%;bottom:auto;width:auto;height:2px;margin:-1px 0 0}

.ch-moves{background:var(--surface);border:1px solid var(--stroke);border-radius:var(--radius-sm);overflow:auto;
  font-family:var(--font-mono);font-size:14px;font-variant-numeric:tabular-nums}
.ch-moves-empty{color:var(--text-dim);font-family:var(--font-ui);padding:2px 4px}
.ch-moves-list{display:flex;flex-direction:column;gap:2px;padding:6px}
.ch-moves-list .ch-move-row{display:grid;grid-template-columns:34px 1fr 1fr;align-items:center;padding:2px 4px;border-radius:6px}
.ch-moves-list .ch-move-row:nth-child(odd){background:var(--stripe)}
.ch-moves-strip{display:flex;align-items:center;gap:12px;white-space:nowrap;overflow-x:auto;overflow-y:hidden;min-height:38px;padding:4px 10px;scrollbar-width:none}
.ch-moves-strip::-webkit-scrollbar{display:none}
.ch-moves-strip .ch-move-row{display:inline-flex;align-items:center;gap:4px;flex:none}
.ch-move-n{color:var(--text-dim)}
.ch-move{padding:2px 6px;border-radius:6px;min-width:2ch}
.ch-move.is-current{background:var(--brand);color:var(--brand-ink);font-weight:700}

.ch-actions{display:flex;gap:6px;width:100%}
.ch-btn{flex:1 1 0;min-width:44px;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 2px;
  border-radius:var(--radius-sm);border:1px solid var(--stroke);background:var(--surface-2);color:var(--text);cursor:pointer;
  font-size:10.5px;font-weight:700;touch-action:manipulation}
.ch-btn span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ch-btn:hover:not(:disabled){background:var(--hover)}
.ch-btn:active:not(:disabled){transform:translateY(1px)}
.ch-btn:disabled{opacity:.4;cursor:not-allowed}
.ch-btn.is-primary{background:var(--brand);color:var(--brand-ink);border-color:transparent}
.ch-btn.is-primary:hover:not(:disabled){background:var(--brand-hover)}
.ch-btn.wide{flex:none;flex-direction:row;gap:8px;width:100%;font-size:15px}
.ch-btn.wide span{overflow:visible}

/* ---------- oynalar ---------- */
.ch-overlay{position:absolute;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--overlay)}
.ch-dialog{width:min(100%,360px);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:20px;
  background:var(--surface-solid);border:1px solid var(--stroke);border-radius:20px;box-shadow:0 20px 50px var(--shadow);
  animation:ch-pop .18s ease-out}
@keyframes ch-pop{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
.ch-dialog-title{margin:0;font-size:20px;line-height:1.2;text-align:center}
.ch-over{align-items:center}
.ch-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.ch-chips .ch-chip{font-size:13px;padding:4px 12px}
.ch-themes{display:flex;gap:8px}
.ch-ui-themes{display:flex;gap:8px}
.ch-ui-themes .ch-time{flex:1 1 0;min-height:44px}
.ch-theme{flex:1 1 0;min-height:44px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 4px;border-radius:12px;
  border:2px solid var(--stroke);background:var(--surface-2);cursor:pointer;font-size:12px;font-weight:700}
.ch-theme.is-on{border-color:var(--brand)}
.ch-swatch{width:44px;height:44px;border-radius:8px;background:conic-gradient(var(--a) 25%,var(--b) 0 50%,var(--a) 0 75%,var(--b) 0)}


/* ---------- kirish ekrani ---------- */
.ch-setup{position:absolute;inset:0;z-index:1;overflow-x:hidden;overflow-y:auto;display:flex;flex-direction:column;padding:clamp(10px,2.2vh,24px) clamp(12px,3vw,44px)}
.ch-setup-card{width:100%;max-width:1200px;margin:0 auto;flex:1 0 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(8px,1.9vh,20px)}
.ch-topbar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}
.ch-topbar-left{display:flex;align-items:center;gap:10px}
.ch-topbar-right{display:flex;align-items:center;justify-content:flex-end;gap:8px}
.ch-logo-badge{display:inline-flex;align-items:center;padding:6px 10px;border-radius:12px;background:#fff;box-shadow:0 2px 8px var(--shadow)}
.ch-logo-badge img{display:block;height:clamp(22px,3.6vh,30px);width:auto}
.ch-icon-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;padding:0;border-radius:12px;border:1px solid var(--stroke);
  background:var(--surface);color:var(--text);cursor:pointer;touch-action:manipulation;box-shadow:0 2px 8px var(--card-shadow)}
.ch-icon-btn:hover{background:var(--hover)}
.ch-btn.ch-exit{flex:none;flex-direction:row;gap:6px;min-height:44px;padding:0 14px;font-size:13px;background:var(--surface);box-shadow:0 2px 8px var(--card-shadow)}
.ch-titleblock{display:flex;align-items:center;justify-content:center;gap:12px}
.ch-setup-mascot{flex:none;width:auto;height:clamp(44px,8.4vh,84px)}
.ch-setup-title{margin:0;font-size:clamp(26px,5vh,46px);line-height:1;font-weight:900;letter-spacing:1px}
.ch-setup-sub{margin:4px 0 0;color:var(--text-dim);font-size:clamp(12px,1.6vh,14px)}

.ch-modes{display:grid;grid-template-columns:1fr 1fr;gap:clamp(10px,2vw,26px);flex:1 1 0;min-height:clamp(110px,24vh,360px);max-height:clamp(220px,50vh,520px)}
.ch-seg-btn{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;min-height:0;min-width:0;
  padding:clamp(10px,2vh,22px);border-radius:26px;border:2px solid var(--stroke);background:var(--surface);color:var(--text);cursor:pointer;
  text-align:center;touch-action:manipulation;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
  box-shadow:0 8px 24px var(--card-shadow);transition:transform .15s,border-color .15s,box-shadow .15s}
.ch-seg-btn:hover{transform:translateY(-2px)}
.ch-seg-btn.is-on{border-color:var(--brand);box-shadow:0 0 0 4px rgba(255,81,43,.18),0 14px 34px var(--shadow)}
.ch-mode-art{position:relative;flex:1 1 0;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.ch-mode-art img{height:100%;width:auto;max-width:48%;object-fit:contain;filter:drop-shadow(0 8px 8px var(--shadow))}
.ch-mode-art .k1{transform:rotate(-13deg);margin-right:-7%}
.ch-mode-art .k2{transform:rotate(13deg);margin-left:-7%}
.ch-mode-art .ch-vs{flex:none;margin:0 clamp(4px,1.4vw,16px);font-size:clamp(20px,4.2vh,40px);font-weight:900;font-style:italic;color:var(--brand);text-shadow:0 2px 0 rgba(255,255,255,.5)}
.ch-mode-title{font-size:clamp(16px,2.8vh,26px);font-weight:900;line-height:1.1}
.ch-mode-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.ch-mode-chip{padding:3px 11px;border-radius:99px;background:var(--chip);font-size:12px;font-weight:700;color:var(--text-dim)}
.ch-mode-chip.lv-easy{color:var(--easy)}
.ch-mode-chip.lv-normal{color:var(--normal)}
.ch-mode-chip.lv-hard{color:var(--hard)}
.ch-mode-check{position:absolute;top:12px;right:12px;width:28px;height:28px;border-radius:50%;background:var(--brand);color:var(--brand-ink);display:none;align-items:center;justify-content:center}
.ch-seg-btn.is-on .ch-mode-check{display:flex}

.ch-panel{display:grid;grid-template-columns:1fr;gap:clamp(10px,1.6vw,22px);padding:clamp(10px,1.9vh,20px) clamp(12px,1.6vw,24px);
  border-radius:24px;background:var(--surface);border:1px solid var(--stroke);box-shadow:0 8px 24px var(--card-shadow);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.is-wide .ch-panel{grid-template-columns:1.15fr 1.2fr 1fr minmax(210px,.8fr);align-items:stretch}
.ch-group{display:flex;flex-direction:column;gap:8px;min-width:0}
.ch-label{font-size:12px;font-weight:800;color:var(--text-dim);letter-spacing:.8px;text-transform:uppercase}
.ch-field{display:flex;align-items:center;gap:10px}
.ch-input{flex:1 1 auto;min-width:0;min-height:44px;padding:0 12px;border-radius:var(--radius-sm);border:1.5px solid var(--stroke);
  background:var(--surface-2);color:var(--text);font:600 16px var(--font-ui);-webkit-user-select:text;user-select:text}
.ch-input::placeholder{color:var(--text-dim);font-weight:500}
.ch-times{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:8px}
.ch-time{min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px;
  border-radius:12px;border:2px solid var(--stroke);background:var(--surface-2);cursor:pointer;touch-action:manipulation}
.ch-time strong{font-size:17px;font-variant-numeric:tabular-nums}
.ch-time span{font-size:11px;color:var(--text-dim)}
.ch-time.is-on{border-color:var(--brand);background:rgba(255,81,43,.12)}
.ch-switch{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:8px 12px;border-radius:12px;
  border:1.5px solid var(--stroke);background:var(--surface-2);cursor:pointer;text-align:left;touch-action:manipulation}
.ch-switch-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.ch-switch-text strong{font-size:14px}
.ch-switch-text span{font-size:12px;color:var(--text-dim)}
.ch-knob{flex:none;position:relative;width:44px;height:26px;border-radius:99px;background:var(--knob-off);transition:background .15s}
.ch-knob::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s}
.ch-switch.is-on .ch-knob{background:var(--brand)}
.ch-switch.is-on .ch-knob::after{transform:translateX(18px)}
.ch-start{flex:1 1 auto;min-height:56px;font-size:clamp(16px,2.6vh,20px);font-weight:900;border-radius:16px;box-shadow:0 8px 20px rgba(255,81,43,.35)}
.ch-setup-actions{display:flex;flex-direction:column;justify-content:flex-end;gap:10px}
.ch-setup:not(.is-wide) .ch-setup-actions{position:sticky;bottom:0;z-index:2;padding:8px 0 4px;background:linear-gradient(to bottom,transparent,var(--stage-bg) 28%)}
.ch-pending-row,.ch-others .ch-pending-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;
  border-radius:10px;background:var(--surface);border:1px solid var(--stroke);font-size:13px}
.ch-others{display:flex;flex-direction:column;gap:6px;width:100%}
.ch-pending-text{color:var(--text-dim)}

/* qiyinlik qatorlari, rang tanlash */
.ch-levels{display:flex;flex-direction:column;gap:8px}
.ch-level-btn{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:46px;padding:6px 14px;border-radius:14px;
  border:2px solid var(--stroke);background:var(--surface-2);color:var(--text);cursor:pointer;touch-action:manipulation;text-align:left}
.ch-level-btn strong{font-size:15px}
.ch-level-btn span{font-size:12px;color:var(--text-dim)}
.ch-level-btn.lv-easy{box-shadow:inset 6px 0 0 var(--easy)}
.ch-level-btn.lv-normal{box-shadow:inset 6px 0 0 var(--normal)}
.ch-level-btn.lv-hard{box-shadow:inset 6px 0 0 var(--hard)}
.ch-level-btn.lv-easy.is-on{border-color:var(--easy);background:rgba(52,211,153,.16)}
.ch-level-btn.lv-normal.is-on{border-color:var(--normal);background:rgba(96,165,250,.16)}
.ch-level-btn.lv-hard.is-on{border-color:var(--hard);background:rgba(245,158,11,.16)}
.ch-colors{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ch-color-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:76px;padding:6px 4px;border-radius:14px;
  border:2px solid var(--stroke);background:var(--surface-2);color:var(--text);cursor:pointer;touch-action:manipulation;font-size:12px;font-weight:700}
.ch-color-btn img{height:40px;width:auto}
.ch-color-q{font-size:32px;line-height:40px;font-weight:900;color:var(--text-dim)}
.ch-color-btn.is-on{border-color:var(--brand);background:rgba(255,81,43,.12)}

/* tor ekran: kartalar ixcham (rasm chapda, nom o'ngda), bo'limlar ketma-ket */
.ch-setup:not(.is-wide) .ch-modes{flex:none;min-height:0;max-height:none;gap:8px}
.ch-setup:not(.is-wide) .ch-seg-btn{flex-direction:row;justify-content:flex-start;gap:8px;padding:8px 10px;border-radius:18px;text-align:left}
.ch-setup:not(.is-wide) .ch-mode-art{flex:none;width:58px;height:50px}
.ch-setup:not(.is-wide) .ch-mode-art img{max-width:none;height:46px}
.ch-setup:not(.is-wide) .ch-mode-art .ch-vs{display:none}
.ch-setup:not(.is-wide) .ch-mode-art .k2{display:none}
.ch-setup:not(.is-wide) .ch-mode-chips{display:none}
.ch-setup:not(.is-wide) .ch-mode-title{font-size:14px}
.ch-setup:not(.is-wide) .ch-mode-check{display:none}
.ch-setup:not(.is-wide) .ch-setup-mascot{height:48px}
.ch-setup:not(.is-wide) .ch-setup-title{font-size:26px}
.ch-setup:not(.is-wide) .ch-topbar{grid-template-columns:auto 1fr;}
.ch-setup:not(.is-wide) .ch-titleblock{grid-column:1/-1;grid-row:2;justify-content:flex-start}
.ch-setup.is-short .ch-titleblock{display:none}

.ch-level{flex:none;margin-right:8px;padding:0 8px;border-radius:99px;border:1px solid currentColor;font-size:11px;line-height:16px;font-weight:800}
.lv-easy .ch-level,.lv-easy .av-ai{color:var(--easy)}
.lv-normal .ch-level,.lv-normal .av-ai{color:var(--normal)}
.lv-hard .ch-level,.lv-hard .av-ai{color:var(--hard)}
.ch-avatar.av-ai{position:relative;overflow:hidden;background:var(--surface-2);border-color:currentColor;font-size:13px;letter-spacing:.5px}
.ch-avatar.av-ai .ch-mascot{position:absolute;left:50%;top:6%;width:150%;height:auto;transform:translateX(-50%)}
.ch-mascot{display:block;pointer-events:none;-webkit-user-drag:none;animation:ch-fade .18s ease-out}
.ch-over-mascot{width:112px;height:auto;max-height:124px;object-fit:contain}
.ch-help-head{display:flex;align-items:center;gap:12px}
.ch-help-head .ch-dialog-title{text-align:left}
.ch-help-mascot{flex:none;width:72px;height:auto;max-height:80px;object-fit:contain}
.ch-help{max-height:100%}
.ch-help-list{margin:0;padding:0 0 0 18px;display:flex;flex-direction:column;gap:8px;color:var(--text);font-size:14px;line-height:1.35;overflow:auto;-webkit-user-select:text;user-select:text}
.ch-toast{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:45;max-width:calc(100% - 20px);display:flex;justify-content:center;
  padding:4px;border-radius:16px;background:var(--surface-solid);box-shadow:0 6px 20px var(--shadow)}
button.ch-move{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:2px 6px;min-height:28px}
button.ch-move:hover{background:var(--chip)}
button.ch-move.is-current{background:var(--brand);color:var(--brand-ink)}
.ch-card.is-ai.lv-easy.is-active{border-color:var(--easy);box-shadow:0 0 14px rgba(52,211,153,.2)}
.ch-card.is-ai.lv-normal.is-active{border-color:var(--normal);box-shadow:0 0 14px rgba(96,165,250,.22)}
.ch-card.is-ai.lv-hard.is-active{border-color:var(--hard);box-shadow:0 0 14px rgba(245,158,11,.22)}
.ch-card.is-ai.is-check{border-color:var(--check)}
.ch-chip.think{color:var(--text);background:var(--chip)}
.ch-dots{display:inline-flex;gap:3px;margin-left:2px}
.ch-dots i{width:4px;height:4px;border-radius:50%;background:currentColor;animation:ch-dot 1s infinite ease-in-out}
.ch-dots i:nth-child(2){animation-delay:.15s}
.ch-dots i:nth-child(3){animation-delay:.3s}
@keyframes ch-dot{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}

/* ---------- saqlash holati ---------- */
.ch-save{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;background:var(--chip);color:var(--text-dim)}
.ch-save.is-queued{color:var(--warn);background:rgba(245,158,11,.14)}
.ch-save.is-saved{color:var(--ok);background:rgba(52,211,153,.14)}
.ch-save.is-error{color:var(--text);background:rgba(244,63,94,.16);border-radius:14px;padding:4px 4px 4px 10px;box-shadow:inset 0 0 0 1px var(--check)}
.ch-retry{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--check);background:transparent;cursor:pointer;font-weight:700;font-size:12px}
.ch-retry:hover{background:rgba(244,63,94,.2)}
.ch-spin-lg{width:20px;height:20px;border-width:3px}
.ch-spin{width:12px;height:12px;border-radius:50%;border:2px solid var(--text-dim);border-top-color:transparent;animation:ch-rot .8s linear infinite}
@keyframes ch-rot{to{transform:rotate(360deg)}}
.ch-dialog-body{margin:0;text-align:center;color:var(--text-dim);font-size:14px}
.ch-dot-color{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #F3ECD8}
.ch-dot-color.av-w{background:#F3ECD8}
.ch-dot-color.av-b{background:#24211E}

@media (prefers-reduced-motion:reduce){
  .ch-spin{animation:none}
  .ch-hint{animation:none}
  .ch-mascot{animation:none}
  .ch-dots i{animation:none;opacity:.7}
  .ch-knob,.ch-knob::after{transition:none}
  .ch-glow{animation:none;opacity:.85}
  .ch-dialog{animation:none}
  .ch-mat-fill,.ch-card{transition:none}
}
`;
