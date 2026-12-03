export const PERSONALIZATION_CSS = `
/* Keep source brand colors. A fine contrast edge makes navy lettering readable on graphite. */
.chess-app.is-dark .ch-brand svg{filter:drop-shadow(0 0 .7px rgba(255,255,255,.8))}
.chess-app .ch-piece{height:94%;max-width:94%;object-fit:contain}
.chess-app .ch-board.is-3d .ch-piece{scale:1 1.04;translate:0 -2%}
/* Tall rendered sets need more visible area than flat icons; retain source proportions. */
.chess-app.ch-custom-pieces .ch-piece{align-self:flex-end;bottom:1%;height:124%;max-width:90%;flex-shrink:0}
.chess-app.ch-custom-pieces .ch-piece.piece-q{height:121%}
.chess-app.ch-custom-pieces .ch-piece.piece-b{height:117%}
.chess-app.ch-custom-pieces .ch-piece.piece-n{height:114%}
.chess-app.ch-custom-pieces .ch-piece.piece-r{height:110%}
.chess-app.ch-custom-pieces .ch-piece.piece-p{height:104%}
.chess-app.ch-custom-pieces .ch-board .ch-piece{scale:none;translate:none;filter:drop-shadow(0 0 .65px rgba(255,255,255,.65)) drop-shadow(0 3px 1.5px rgba(0,0,0,.65))}
.chess-app.ch-custom-pieces .ch-row:first-child .ch-piece{max-height:calc(100% + var(--frame) - 4px)}
.chess-app.ch-custom-pieces .ch-ghost{height:calc(var(--sq)*1.24);max-width:calc(var(--sq)*.9)}
.chess-app.ch-custom-pieces .ch-ghost.piece-q{height:calc(var(--sq)*1.21)}
.chess-app.ch-custom-pieces .ch-ghost.piece-b{height:calc(var(--sq)*1.17)}
.chess-app.ch-custom-pieces .ch-ghost.piece-n{height:calc(var(--sq)*1.14)}
.chess-app.ch-custom-pieces .ch-ghost.piece-r{height:calc(var(--sq)*1.10)}
.chess-app.ch-custom-pieces .ch-ghost.piece-p{height:calc(var(--sq)*1.04)}
.chess-app .ch-collection-art img{width:31%;margin:0 1%;max-height:100%}
.chess-app .ch-person-avatar{position:relative;display:inline-flex;width:100%;height:100%;flex:none;align-items:center;justify-content:center}
.chess-app .ch-person-avatar .ch-person-portrait{position:absolute;width:var(--portrait-size);height:var(--portrait-size);object-fit:cover;border-radius:50%;pointer-events:none}
.chess-app .ch-person-avatar .ch-person-frame{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.chess-app .ch-profile-link .ch-person-avatar{width:38px;height:38px}
.chess-app .ch-profile-preview-tabs{display:flex;gap:4px;padding:4px;border:1px solid var(--stroke);border-radius:10px;margin-bottom:18px;background:var(--surface-2)}
.chess-app .ch-profile-preview-tabs button{flex:1;min-height:44px;border:0;border-radius:7px;background:transparent;color:var(--text-dim);font:inherit;font-size:12px;cursor:pointer}
.chess-app .ch-profile-preview-tabs button.is-on{background:var(--accent);color:var(--on-accent)}
.chess-app .ch-profile-preview [hidden]{display:none}
.chess-app .ch-identity-card{border:1px solid var(--stroke);border-radius:12px;background:var(--surface-solid);overflow:hidden;text-align:left;margin-bottom:20px}
.chess-app .ch-identity-cover{display:block;width:100%;aspect-ratio:3/1;object-fit:cover}
.chess-app .ch-identity-main{padding:0 20px 20px}
.chess-app .ch-identity-main>.ch-person-avatar{width:150px;height:150px;margin:-48px 0 0 -15px}
.chess-app .ch-identity-main h2{font-size:23px;overflow-wrap:anywhere;margin:8px 0 0}
.chess-app .ch-identity-main p{margin:5px 0 0}
.chess-app .ch-identity-medal{display:flex;align-items:center;gap:14px;border-top:1px solid var(--stroke);margin-top:18px;padding-top:12px}
.chess-app .ch-identity-medal>img{width:70px;height:70px;object-fit:contain}
.chess-app .ch-identity-medal div{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--text)}
.chess-app .ch-identity-medal span{color:var(--text-dim);font-size:11px}
.chess-app .ch-profile-name-field{display:flex;flex-direction:column;gap:8px;margin-bottom:20px}
.chess-app .ch-profile-name-field .ch-input{width:100%;padding:10px 14px}
.chess-app .ch-personalization-group{border:0;padding:0;margin:0 0 22px;min-width:0}
.chess-app .ch-personalization-group legend{padding:0;margin:0 0 10px;color:var(--text-dim);font-size:12px;font-weight:600}
.chess-app .ch-personalization-choices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.chess-app .ch-personalization-choice{position:relative;display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;aspect-ratio:1;padding:6px;border:1px solid var(--stroke);border-radius:12px;background:var(--surface);color:var(--text-dim);cursor:pointer}
.chess-app .ch-personalization-choice img{width:100%;height:100%;object-fit:contain;border-radius:8px;pointer-events:none}
.chess-app .is-avatars .ch-personalization-choice img{border-radius:50%;object-fit:cover}
.chess-app .is-covers .ch-personalization-choices{grid-template-columns:repeat(2,minmax(0,1fr))}
.chess-app .is-covers .ch-personalization-choice{aspect-ratio:3/1;padding:4px}
.chess-app .ch-personalization-choice.is-on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:var(--accent-soft)}
.chess-app .ch-personalization-choice:hover{border-color:var(--accent-edge)}
.chess-app .ch-personalization-check{position:absolute;right:5px;top:5px;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--accent);color:var(--on-accent)}
.chess-app .ch-personalization-none{flex-direction:column;gap:8px;font-size:10px}
.chess-app .ch-personalization-caption{font-size:11px;line-height:1.6;color:var(--text-dim);margin:0}
.chess-app .ch-profile.is-compact .ch-personalization-choices{gap:7px}
.chess-app .ch-profile.is-compact .is-frames .ch-personalization-choices,.chess-app .ch-profile.is-compact .is-medals .ch-personalization-choices{grid-template-columns:repeat(3,minmax(0,1fr))}
/* Same banner + content structure for both game modes and both UI themes. */
.chess-app .ch-seg-btn,.chess-app .ch-setup.is-short.is-wide .ch-seg-btn{padding:0;gap:0;overflow:hidden;justify-content:flex-start;border-radius:18px}
.chess-app .ch-seg-btn::before{display:none}
.chess-app .ch-mode-art.ch-mode-banner,.chess-app .ch-setup.is-short.is-wide .ch-mode-banner{display:block;width:100%;height:auto;flex:1;min-height:0;max-height:none;overflow:hidden}
.chess-app .ch-mode-banner img{width:100%;height:100%;max-width:none;object-fit:cover;filter:none;display:block}
.chess-app .ch-mode-content{display:block;position:relative;text-align:left;flex:none;width:100%;min-height:112px;padding:18px 22px;background:var(--surface-solid)}
.chess-app .ch-mode-heading{padding-right:50px;gap:6px}
.chess-app .ch-mode-chips{justify-content:flex-start;margin-top:12px;gap:6px}
.chess-app .ch-mode-title{font-size:22px;line-height:1.2}
.chess-app .ch-mode-play{position:absolute;right:20px;top:20px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--accent);color:var(--on-accent)}
.chess-app .ch-mode-check{z-index:2;top:12px;right:12px}
.chess-app .ch-setup.is-short.is-wide .ch-mode-content{min-height:80px;padding:12px 18px}
.chess-app .ch-setup.is-short.is-wide .ch-mode-chips{margin-top:8px}
.chess-app .ch-setup.is-short.is-wide .ch-mode-play{top:17px;right:16px}
.chess-app .ch-setup:not(.is-wide):not(.is-short) .ch-modes{height:100px}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-modes{height:82px}
.chess-app .ch-setup:not(.is-wide) .ch-setup-sub{display:none}
.chess-app .ch-setup:not(.is-wide) .ch-setup-title{font-size:28px}
.chess-app .ch-setup:not(.is-wide) .ch-seg-btn{padding:0;gap:0;border-radius:12px;justify-content:flex-start}
.chess-app .ch-setup:not(.is-wide) .ch-mode-banner{display:block;flex:1;width:100%;height:auto;min-height:0;max-height:none}
.chess-app .ch-setup:not(.is-wide) .ch-mode-banner img{display:block;width:100%;height:100%;max-width:none;object-fit:cover}
.chess-app .ch-setup:not(.is-wide) .ch-seg-btn[data-mode="pvc"] .ch-mode-banner>img:first-child{display:block}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-mode-banner{background:var(--surface-solid)}
.chess-app .ch-setup.is-short:not(.is-wide) .ch-mode-banner img{object-fit:contain}
.chess-app .ch-setup:not(.is-wide) .ch-mode-content{padding:10px;min-height:38px;text-align:left}
.chess-app .ch-setup:not(.is-wide) .ch-mode-heading{padding:0}
.chess-app .ch-setup:not(.is-wide) .ch-mode-title{font-size:15px}
.chess-app .ch-setup:not(.is-wide) .ch-mode-description,.chess-app .ch-setup:not(.is-wide) .ch-mode-chips,.chess-app .ch-setup:not(.is-wide) .ch-mode-play{display:none}
/* Junior platform light UI. Origins stays graphite/gold. */
.chess-app:not(.is-dark){background:var(--bg)}
.chess-app:not(.is-dark) .ch-bg{display:none}
.chess-app:not(.is-dark) .ch-topbar,.chess-app:not(.is-dark) .ch-profile-nav{background:var(--surface-solid);box-shadow:0 2px 8px var(--card-shadow)}
.chess-app:not(.is-dark) .ch-setup-title,.chess-app:not(.is-dark) .ch-brand-title,.chess-app:not(.is-dark) .ch-gtext strong{font-family:var(--font-ui);font-weight:800;letter-spacing:-.7px;color:var(--text)}
.chess-app:not(.is-dark) .ch-seg-btn{background:var(--surface-solid);box-shadow:0 6px 18px var(--card-shadow)}
.chess-app:not(.is-dark) .ch-seg-btn.is-on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent),0 8px 22px var(--card-shadow)}
.chess-app:not(.is-dark) .ch-mode-chip{background:var(--surface-2);color:var(--text-dim)}
.chess-app:not(.is-dark) .ch-panel,.chess-app:not(.is-dark) .ch-profile-preview{background:var(--surface-solid);box-shadow:0 6px 18px var(--card-shadow);backdrop-filter:none}
.chess-app:not(.is-dark) .ch-btn.is-primary{box-shadow:0 3px 0 var(--accent-edge),0 6px 12px var(--card-shadow)}
.chess-app:not(.is-dark) .ch-collection-card{background:var(--surface-solid)}
.chess-app:not(.is-dark) .ch-collection-card.is-on{background:var(--accent-soft)}
`;
