// Chess Origins composition, with Junior identity. All selectors stay inside the game.
export const ORIGINS_CSS = `
.chess-app{font-weight:500;background:radial-gradient(ellipse at 45% 25%,var(--surface-2),transparent 65%),linear-gradient(145deg,var(--bg),var(--bg2))}
.chess-app .ch-bg::before{opacity:.35;background-size:120px 120px}
.chess-app .ch-bg-piece{filter:blur(3px);animation:none}
.chess-app .ch-setup{padding:0 32px 24px;gap:24px}
.chess-app .ch-setup-card{max-width:1240px;gap:22px;justify-content:center}
.chess-app .ch-topbar{position:relative;z-index:3;flex:none;width:calc(100% + 64px);margin:0 -32px;padding:14px 32px;grid-template-columns:1fr auto 1fr;min-height:80px;gap:24px;border-bottom:1px solid var(--stroke);background:var(--surface);box-shadow:0 6px 24px var(--card-shadow)}
.chess-app .ch-logo-badge{padding:6px 10px;border:0;border-radius:10px;box-shadow:none}
.chess-app .ch-logo-badge img{height:28px}
.chess-app .ch-titleblock{gap:10px}
.chess-app .ch-setup-title{font-size:26px;font-weight:600;letter-spacing:1px;color:var(--accent);text-shadow:none}
.chess-app .ch-setup-sub{font-size:12px;font-weight:400;letter-spacing:.3px;margin-top:5px}
.chess-app .ch-setup-mascot{height:46px;animation:none}
.chess-app .ch-topbar-right{gap:8px}
.chess-app .ch-round,.chess-app .ch-icon-btn{width:44px;height:44px;border-radius:12px;border:1px solid var(--stroke);background:var(--surface);box-shadow:inset 0 1px 0 var(--stroke);color:var(--text-dim)}
.chess-app .ch-round:hover,.chess-app .ch-icon-btn:hover{color:var(--accent);border-color:var(--accent-edge);background:var(--hover)}
.chess-app .ch-modes{flex:none;min-height:0;max-height:none;height:clamp(160px,calc(var(--app-height) - 414px),360px);gap:24px;width:100%;align-self:center}
.chess-app .ch-seg-btn{padding:22px 24px 18px;border:1px solid var(--stroke);border-radius:18px;background:linear-gradient(150deg,var(--surface-2),var(--surface-solid));box-shadow:0 14px 32px var(--card-shadow);gap:12px}
.chess-app .ch-seg-btn::before{content:'';position:absolute;width:75%;height:50%;bottom:10%;left:12.5%;background:conic-gradient(var(--accent-soft) 25%,transparent 0 50%,var(--accent-soft) 0 75%,transparent 0) 0 0/48px 48px;transform:perspective(400px) rotateX(64deg);opacity:.7;pointer-events:none}
.chess-app .ch-seg-btn.is-on{border-color:var(--accent-edge);background:linear-gradient(135deg,var(--accent-soft),var(--surface-solid) 75%);box-shadow:0 0 0 1px var(--accent-edge),0 16px 36px var(--card-shadow)}
.chess-app .ch-seg-btn:hover{transform:translateY(-2px);border-color:var(--accent-edge)}
.chess-app .ch-mode-heading{display:flex;flex-direction:column;gap:6px;position:relative;z-index:1}
.chess-app .ch-mode-title{font-size:21px;line-height:1.2;font-weight:600;letter-spacing:.3px}
.chess-app .ch-mode-description{font-size:13px;font-weight:400;color:var(--text-dim)}
.chess-app .ch-mode-art{max-height:220px;flex:1;z-index:1}
.chess-app .ch-mode-art img{max-width:42%;height:100%;filter:drop-shadow(0 12px 8px var(--shadow))}
.chess-app .ch-mode-art .k1{transform:rotate(-18deg);margin-right:-3%}
.chess-app .ch-mode-art .k2{transform:rotate(18deg);margin-left:-3%}
.chess-app .ch-seg-btn.is-on .ch-mode-art img{animation:none}
.chess-app .ch-mode-art .ch-vs{color:var(--accent);font-size:26px;font-weight:500;font-style:normal;text-shadow:none}
.chess-app .ch-mode-chips{position:relative;z-index:1}
.chess-app .ch-mode-chip{font-weight:500;font-size:11px;padding:4px 12px;border:1px solid var(--stroke);background:var(--chip)}
.chess-app .ch-mode-check{top:14px;right:14px;width:22px;height:22px;background:var(--accent);color:var(--on-accent);box-shadow:none}
.chess-app .ch-panel{position:relative;border:1px solid var(--stroke);border-radius:18px;background:var(--surface);box-shadow:0 14px 32px var(--card-shadow);padding:20px;gap:20px;backdrop-filter:blur(16px)}
.chess-app .is-wide .ch-panel.is-pvp,.chess-app .is-wide .ch-panel.is-pvc{grid-template-columns:1fr 1fr 1fr}
.chess-app .is-wide .ch-panel>.ch-setup-actions{grid-column:1/-1;border-top:1px solid var(--stroke);padding-top:14px;align-items:flex-end}
.chess-app .is-wide .ch-panel>.ch-setup-actions .ch-start{width:300px}
.chess-app .is-wide .ch-panel>.ch-group+.ch-group{border-left:1px solid var(--stroke);padding-left:20px}
.chess-app .ch-label{font-size:11px;font-weight:600;letter-spacing:1.2px}
.chess-app .ch-group{gap:8px}
.chess-app .ch-field{gap:8px}
.chess-app .ch-input{min-height:44px;border:1px solid var(--stroke);border-radius:9px;font-size:14px;font-weight:500;background:var(--surface-2)}
.chess-app .ch-input:focus{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}
.chess-app .ch-times{grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:5px}
.chess-app .ch-time,.chess-app .ch-level-btn,.chess-app .ch-switch,.chess-app .ch-theme,.chess-app .ch-color-tile{border:1px solid var(--stroke);border-radius:9px;box-shadow:none;background:var(--surface-2)}
.chess-app .ch-time{min-height:58px}
.chess-app .ch-time strong{font-size:16px;font-weight:600}
.chess-app .ch-time span{font-size:10px;font-weight:400}
.chess-app .ch-time.is-on{border-color:var(--accent-edge);background:var(--accent-soft);box-shadow:inset 0 -2px var(--accent);color:var(--text)}
.chess-app .ch-switch{min-height:58px;padding:8px 10px}
.chess-app .ch-switch-text strong{font-size:12px;font-weight:600}
.chess-app .ch-switch-text span{font-size:11px;font-weight:400}
.chess-app .ch-switch.is-on .ch-knob{background:var(--accent)}
.chess-app .ch-knob{width:40px;height:24px}
.chess-app .ch-knob::after{width:18px;height:18px}
.chess-app .ch-switch.is-on .ch-knob::after{transform:translateX(16px)}
.chess-app .ch-levels{gap:6px}
.chess-app .ch-level-btn{min-height:44px;padding:8px;gap:6px}
.chess-app .ch-level-btn strong{font-size:13px;font-weight:600}
.chess-app .ch-color-tile{max-width:54px;height:48px}
.chess-app .ch-color-btn{min-height:64px}
.chess-app .ch-color-tile img{height:38px}
.chess-app .ch-color-btn.is-on .ch-color-tile{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}
.chess-app .ch-color-btn.is-on .ch-color-name{color:var(--accent)}
.chess-app .ch-seg2{border:1px solid var(--stroke);border-radius:10px;padding:3px;background:var(--surface-2)}
.chess-app .ch-seg2-btn{min-height:44px;min-width:44px;padding:0 10px;font-size:12px;border-radius:7px;font-weight:600}
.chess-app .ch-seg2-btn.is-on{background:var(--accent);color:var(--on-accent);box-shadow:none}
.chess-app .ch-btn{border:1px solid var(--stroke);border-radius:10px;background:var(--surface);box-shadow:inset 0 1px 0 var(--stroke);font-weight:500;gap:5px;transition:background .15s,border-color .15s,transform .15s}
.chess-app .ch-btn .ch-icon,.chess-app.is-dark .ch-btn .ch-icon{color:var(--text-dim)}
.chess-app .ch-btn:hover:not(:disabled){border-color:var(--accent-edge);box-shadow:none;background:var(--hover);transform:translateY(-1px)}
.chess-app .ch-btn:active:not(:disabled){transform:translateY(1px);box-shadow:none}
.chess-app .ch-btn.is-primary,.chess-app .ch-btn.is-cta{background:var(--accent);color:var(--on-accent);border-color:var(--accent-edge);box-shadow:0 3px 0 var(--accent-edge),0 8px 22px var(--card-shadow)}
.chess-app .ch-btn.is-primary .ch-icon{color:var(--on-accent)}
.chess-app .ch-btn.is-primary:hover:not(:disabled){background:var(--accent);filter:brightness(1.08);box-shadow:0 3px 0 var(--accent-edge)}
.chess-app .ch-start{animation:none;min-height:50px;font-weight:600}
.chess-app .ch-btn.is-cta.wide{font-size:16px;font-weight:600}
.chess-app .ch-btn:disabled{box-shadow:none;opacity:.65}
.chess-app .ch-btn[data-act="hint"]:not(:disabled){background:var(--accent-soft);border-color:var(--accent-edge);color:var(--accent);box-shadow:none}
.chess-app .ch-btn[data-act="hint"]:not(:disabled) .ch-icon{color:var(--accent)}
.chess-app .ch-gbar{max-width:1240px;height:58px;border-bottom:1px solid var(--stroke);padding-bottom:8px}
.chess-app .ch-gtext strong{font-size:22px;font-weight:500;letter-spacing:1px;text-shadow:none;color:var(--accent)}
.chess-app .ch-gmascot{height:42px;animation:none}
.chess-app .ch-modechip{color:var(--text-dim);background:none;box-shadow:none;padding:0;font-size:11px;font-weight:400}
.chess-app .ch-body{align-items:center}
.chess-app.ch-wide .ch-main{height:100%}
.chess-app .ch-side{height:min(100%,660px);gap:14px}
.chess-app .ch-card,.chess-app .ch-moves,.chess-app .ch-coach{border:1px solid var(--stroke);border-radius:14px;background:var(--surface);box-shadow:0 10px 24px var(--card-shadow);backdrop-filter:blur(12px)}
.chess-app .ch-card.is-active{border-color:var(--accent-edge);box-shadow:inset 3px 0 var(--accent),0 10px 24px var(--card-shadow)}
.chess-app .ch-card.is-ai{border-color:var(--stroke);box-shadow:0 10px 24px var(--card-shadow)}
.chess-app .ch-card.is-ai.is-active{border-color:var(--accent-edge);box-shadow:inset 3px 0 var(--accent)}
.chess-app .ch-card.is-check{border-color:var(--check);box-shadow:inset 3px 0 var(--check)}
.chess-app .ch-name{font-weight:600;font-size:14px}
.chess-app.ch-wide .ch-name{font-size:15px}
.chess-app.ch-wide .ch-card{min-height:86px;padding:12px}
.chess-app.ch-wide .ch-avatar{width:44px;height:44px}
.chess-app .ch-card.is-active .ch-avatar{animation:none}
.chess-app .ch-clock{border-radius:8px;background:var(--clock-bg);color:var(--clock-fg);font-size:22px;font-weight:500;box-shadow:none;padding:7px 9px;min-width:90px}
.chess-app .ch-clock.is-running{background:var(--accent-soft);color:var(--accent)}
.chess-app .ch-clock.is-low{background:var(--check);color:var(--on-check)}
.chess-app .ch-chip{font-weight:500;font-size:10px;padding:3px 7px}
.chess-app .ch-moves{font-size:14px;font-weight:400}
.chess-app .ch-moves-title{padding:16px;font-size:10px;font-weight:500;letter-spacing:1.6px;color:var(--text-dim);border-bottom:1px solid var(--stroke)}
.chess-app .ch-moves-empty{padding:30px 16px;font-size:13px;line-height:1.6}
.chess-app .ch-moves-strip .ch-moves-empty{padding:0 4px}
.chess-app .ch-move.is-current{background:var(--accent-soft);color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent-edge)}
.chess-app .ch-mat.is-vertical{width:12px;border-radius:8px;height:calc(var(--board-px) * .8);background:var(--clock-bg);box-shadow:0 0 0 1px var(--stroke)}
.chess-app .ch-mat-mid{background:var(--accent)}
.chess-app .ch-board{border-radius:10px;box-shadow:0 1px 0 1px var(--board-accent),0 9px 0 var(--board-frame),0 24px 40px var(--shadow);animation:ch-board-in .35s both}
.chess-app .ch-grid{border-radius:4px;box-shadow:0 0 0 1px var(--board-accent)}
.chess-app .ch-sq{border-radius:0!important}
.chess-app .ch-piece{height:84%;filter:drop-shadow(1px 4px 2px rgba(0,0,0,.4))}
.chess-app .ch-coord{font-size:max(9px,calc(var(--sq)*.15));font-weight:500}
.chess-app .ch-sq.is-last::before{box-shadow:inset 0 0 0 2px var(--board-accent)}
.chess-app .ch-dot{width:23%;height:23%;box-shadow:0 0 10px var(--legal),0 0 0 1px rgba(255,255,255,.4);opacity:.75}
.chess-app .ch-board.is-3d{transform:perspective(1800px) rotateX(28deg) scale(.94);transform-style:preserve-3d;box-shadow:0 1px 0 var(--board-accent),0 12px 0 var(--board-frame),0 14px 0 var(--accent-edge),0 35px 40px var(--shadow)}
.chess-app .ch-board.is-3d .ch-piece{scale:1 1.13;translate:0 -5%;transform-origin:center bottom}
.chess-app .ch-board.is-2d .ch-piece{filter:drop-shadow(0 2px 1px rgba(0,0,0,.25))}
.chess-app .ch-dialog{border:1px solid var(--stroke);border-radius:18px;background:var(--surface-solid);box-shadow:0 24px 80px var(--shadow)}
.chess-app .ch-dialog-title{font-weight:600;color:var(--text);text-shadow:none}
.chess-app .ch-stat{border:1px solid var(--stroke);border-radius:10px}
.chess-app .ch-stat-v{font-weight:500}
.chess-app .ch-help-list li{border:1px solid var(--stroke);border-radius:10px;font-weight:400}
.chess-app .ch-help-list li::before{background:var(--accent);color:var(--on-accent);box-shadow:none}
.chess-app .ch-theme.is-on{border-color:var(--accent);box-shadow:none;background:var(--accent-soft)}
.chess-app .ch-bubble{background:var(--accent-soft);font-size:13px;font-weight:500}
.chess-app .ch-bubble::before{border-right-color:var(--accent-soft)}
.chess-app.ch-tall .ch-board.is-3d{transform:rotateX(10deg) scaleY(1.016)}
.chess-app.ch-tall .ch-board.is-3d .ch-piece{scale:1 1.03;translate:0 -2%}
.chess-app .ch-board.is-3d.is-promoting{transform:none}
.chess-app .ch-setup:not(.is-wide){padding:0 14px 14px;gap:14px}
.chess-app .ch-setup:not(.is-wide) .ch-setup-card{gap:14px}
.chess-app .ch-setup:not(.is-wide) .ch-topbar{min-height:0;gap:8px;grid-template-columns:auto 1fr;width:calc(100% + 28px);margin:0 -14px;padding:10px 14px}
.chess-app .ch-setup:not(.is-wide) .ch-logo-badge img{height:24px}
.chess-app .ch-setup:not(.is-wide) .ch-titleblock{justify-content:center;padding:0}
.chess-app .ch-setup:not(.is-wide) .ch-setup-title{font-size:26px}
.chess-app .ch-setup:not(.is-wide) .ch-setup-mascot{height:38px}
.chess-app .ch-setup:not(.is-wide) .ch-modes{width:100%;height:100px;gap:10px}
.chess-app .ch-setup:not(.is-wide) .ch-seg-btn{padding:10px;flex-direction:column;gap:6px;justify-content:center;border-radius:12px}
.chess-app .ch-setup:not(.is-wide) .ch-mode-art{display:none}
.chess-app .ch-setup:not(.is-wide) .ch-mode-title{font-size:15px;overflow-wrap:normal}
.chess-app .ch-setup:not(.is-wide) .ch-mode-description{font-size:11px;line-height:1.4}
.chess-app .ch-setup:not(.is-wide) .ch-panel{padding:14px;gap:14px}
.chess-app .ch-setup:not(.is-wide) .ch-levels{flex-direction:row}
.chess-app .ch-setup:not(.is-wide) .ch-level-btn{flex:1;justify-content:center}
.chess-app .ch-setup:not(.is-wide) .ch-level-btn span{display:none}
.chess-app .ch-setup:not(.is-wide) .ch-field .ch-avatar{width:34px;height:34px}
.chess-app .ch-setup:not(.is-wide) .ch-flipgroup{flex-direction:row;align-items:center}
.chess-app .ch-setup:not(.is-wide) .ch-flipgroup .ch-switch{flex:1;min-width:0}
.chess-app .ch-setup:not(.is-wide) .ch-switch-text span{display:none}
.chess-app .ch-setup:not(.is-wide) .ch-setup-actions{padding-top:4px}
.chess-app .ch-setup.is-short .ch-modes{height:64px}
.chess-app .ch-setup.is-short .ch-mode-description{display:none}
.chess-app .ch-setup.is-short .ch-setup-card{gap:10px}
.chess-app .ch-setup.is-short .ch-panel{gap:10px;padding:12px}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-levels{flex-direction:row}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-level-btn{flex:1;justify-content:center}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-level-btn span{display:none}
.chess-app .ch-setup.is-short.is-wide{padding:0 24px 14px;gap:14px}
.chess-app .ch-setup.is-short.is-wide .ch-setup-card{gap:14px}
.chess-app .ch-setup.is-short.is-wide .ch-topbar{min-height:64px;width:calc(100% + 48px);margin:0 -24px;padding:10px 24px}
.chess-app .ch-setup.is-short.is-wide .ch-titleblock{display:flex}
.chess-app .ch-setup.is-short.is-wide .ch-setup-title{font-size:26px}
.chess-app .ch-setup.is-short.is-wide .ch-setup-mascot{height:40px}
.chess-app .ch-setup.is-short.is-wide .ch-setup-sub{display:none}
.chess-app .ch-setup.is-short.is-wide .ch-modes{height:clamp(150px,calc(var(--app-height) - 400px),220px)}
.chess-app .ch-setup.is-short.is-wide .ch-mode-art{max-height:100px}
.chess-app .ch-setup.is-short.is-wide .ch-seg-btn{padding:12px;gap:6px}
.chess-app .ch-setup.is-short.is-wide .ch-mode-heading{gap:3px}
.chess-app .ch-icon{display:block;flex-shrink:0;overflow:visible}
.chess-app .ch-setup.is-wide .ch-topbar-left{min-width:0}
@media(prefers-reduced-motion:reduce){.chess-app *,.chess-app *::before,.chess-app *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;
