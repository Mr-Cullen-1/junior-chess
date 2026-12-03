export const PROFILE_CSS = `
.chess-app .ch-brand{display:inline-flex;width:112px;height:36px;color:var(--accent);flex-shrink:0;align-items:center}
.chess-app .ch-brand svg{display:block;width:100%;height:100%;overflow:visible}
.chess-app .ch-setup-title,.chess-app .ch-brand-title,.chess-app .ch-gtext strong{font-family:Georgia,'Times New Roman',serif;font-weight:700;letter-spacing:.5px;color:var(--accent)}
.chess-app .ch-setup-title{font-size:36px;line-height:1.12}
.chess-app .ch-setup-sub{font-size:10px;letter-spacing:1.6px;margin-top:6px}
.chess-app .ch-gtext strong{font-size:30px}
.chess-app .ch-profile-link{color:var(--accent);border-color:var(--accent-edge);background:var(--accent-soft)}
.chess-app .ch-setup.is-short.is-wide .ch-setup-title{font-size:26px}
.chess-app .ch-setup:not(.is-wide) .ch-brand{width:84px;height:30px}
.chess-app .ch-setup:not(.is-wide) .ch-topbar-right{gap:6px}
.chess-app .ch-setup:not(.is-wide) .ch-exit{width:44px;padding:0;justify-content:center}
.chess-app .ch-setup:not(.is-wide) .ch-exit span{display:none}
.chess-app .ch-setup:not(.is-wide) .ch-setup-title{font-size:32px}
.chess-app .ch-setup:not(.is-wide):not(.is-short) .ch-modes{height:80px}
.chess-app .ch-board-art{position:absolute;inset:0;display:block;border:var(--frame,7px) solid transparent;border-image-repeat:stretch;pointer-events:none;border-radius:inherit;background-size:100% 100%}
.chess-app .ch-board-art.is-plain{inset:var(--frame,7px);border:0}
.chess-app .ch-board-art.is-flipped{transform:rotate(180deg)}
.chess-app .has-art .ch-sq,.chess-app .ch-preview-board.has-art .ch-preview-grid>span{background:none}
.chess-app .has-art .ch-coord{background:var(--board-frame);color:var(--board-accent);border-radius:2px;padding:0 2px;line-height:1.2}
.chess-app .ch-profile{position:absolute;inset:0;z-index:4;background:var(--bg);display:flex;flex-direction:column;min-width:0;text-align:left}
.chess-app .ch-profile-nav{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;padding:16px 32px;border-bottom:1px solid var(--stroke);background:var(--surface)}
.chess-app .ch-profile-nav .ch-btn{justify-self:end;min-height:44px;padding:0 16px;gap:8px;flex-direction:row}
.chess-app .ch-brand-title{font-size:32px;white-space:nowrap}
.chess-app .ch-profile-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:32px}
.chess-app .ch-profile-heading,.chess-app .ch-profile-layout{max-width:1320px;margin:0 auto}
.chess-app .ch-profile-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px;color:var(--accent)}
.chess-app .ch-profile-heading h1{margin:8px 0;font-size:36px;line-height:1.15;color:var(--text);font-weight:600}
.chess-app .ch-profile-heading p{margin:0;color:var(--text-dim);font-size:14px;line-height:1.6}
.chess-app .ch-profile-eyebrow{text-transform:uppercase;letter-spacing:2px;font-size:10px}
.chess-app .ch-profile-layout{display:grid;grid-template-columns:minmax(280px,360px) minmax(0,1fr);gap:32px;align-items:start;padding-bottom:20px}
.chess-app .ch-profile-preview{position:sticky;top:0;padding:22px;border:1px solid var(--stroke);border-radius:18px;background:var(--surface);min-width:0;text-align:center;box-shadow:0 16px 32px var(--card-shadow)}
.chess-app .ch-profile-preview-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px;text-align:left}
.chess-app .ch-live-dot{height:7px;width:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 4px var(--accent-soft)}
.chess-app .ch-preview-board{--frame:12px;position:relative;padding:var(--frame);border-radius:10px;background:var(--board-frame);box-shadow:0 8px 0 var(--board-frame),0 18px 28px var(--shadow);margin:14px 0 28px;isolation:isolate}
.chess-app .ch-preview-board.has-art{--frame:26px}
.chess-app .ch-preview-board.is-3d{transform:perspective(1000px) rotateX(15deg) scale(.97)}
.chess-app .ch-preview-grid{position:relative;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));aspect-ratio:1;overflow:hidden}
.chess-app .ch-preview-grid>span{position:relative;min-width:0;display:flex;justify-content:center;align-items:center;aspect-ratio:1;background:var(--sq-light)}
.chess-app .ch-preview-grid>span.is-dark{background:var(--sq-dark)}
.chess-app .ch-preview-grid img{width:94%;height:94%;object-fit:contain;filter:drop-shadow(0 2px 1px var(--shadow))}
.chess-app .ch-preview-grid small{position:absolute;font-size:7px;line-height:1;color:var(--coord-on-light)}
.chess-app .ch-preview-grid .is-dark small{color:var(--coord-on-dark)}
.chess-app .ch-preview-rank{left:1px;top:1px}.chess-app .ch-preview-file{right:1px;bottom:1px}
.chess-app .ch-profile-preview h2{margin:0;font-size:21px;color:var(--text);font-weight:600}
.chess-app .ch-profile-preview p{font-size:12px;color:var(--text-dim);line-height:1.6;margin:8px 0 18px}
.chess-app .ch-profile-preview-controls{display:flex;justify-content:center;margin:16px 0 22px}
.chess-app .ch-profile-note{display:flex;align-items:center;justify-content:center;gap:7px;color:var(--accent);font-size:11px}
.chess-app .ch-profile-preview .ch-profile-session{font-size:11px;margin:10px 0 0;line-height:1.6}
.chess-app .ch-profile-options{display:flex;flex-direction:column;gap:32px;min-width:0}
.chess-app .ch-profile-section h2{font-size:20px;font-weight:600;color:var(--text);margin:0 0 16px;letter-spacing:.2px}
.chess-app .ch-collection-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.chess-app .ch-collection-card{position:relative;display:flex;flex-direction:column;min-width:0;cursor:pointer;padding:14px;border:1px solid var(--stroke);border-radius:14px;background:linear-gradient(145deg,var(--surface-2),var(--surface));color:var(--text);text-align:left;transition:border-color .15s,background .15s}
.chess-app .ch-collection-card:hover,.chess-app .ch-board-choice:hover{border-color:var(--accent-edge);background:var(--hover)}
.chess-app .ch-collection-card.is-on,.chess-app .ch-board-choice.is-on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent-edge);background:var(--accent-soft)}
.chess-app .ch-collection-art{display:flex;align-items:flex-end;justify-content:center;height:104px;margin-bottom:14px}
.chess-app .ch-collection-art img{width:38%;height:88%;object-fit:contain;filter:drop-shadow(0 6px 4px var(--shadow));margin:0 -2%}
.chess-app .ch-collection-art img:nth-child(2){height:100%;z-index:1}
.chess-app .ch-collection-caption{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:14px;line-height:1.3}
.chess-app .ch-collection-caption .ch-icon{color:var(--accent)}
.chess-app .ch-collection-card small{color:var(--text-dim);font-size:10px;margin-top:6px}
.chess-app .ch-board-choice-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.chess-app .ch-board-choice{position:relative;min-width:0;display:flex;flex-direction:column;gap:9px;padding:8px;border:1px solid var(--stroke);border-radius:10px;background:var(--surface);color:var(--text-dim);text-align:left;cursor:pointer}
.chess-app .ch-board-choice>img,.chess-app .ch-board-sample{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px}
.chess-app .ch-board-sample{border:7px solid var(--rim);background:conic-gradient(var(--a) 25%,var(--b) 0 50%,var(--a) 0 75%,var(--b) 0) 0 0/25% 25%}
.chess-app .ch-board-choice>span:last-of-type{font-size:11px;line-height:1.4}
.chess-app .ch-board-choice>.ch-icon{position:absolute;right:10px;top:10px;background:var(--accent);color:var(--on-accent);border-radius:50%;padding:2px;width:20px;height:20px}
.chess-app .ch-profile-prefs{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.chess-app .ch-profile-prefs .ch-switch{min-height:64px;text-align:left}
.chess-app .ch-profile-appearance{display:flex;flex-direction:column;gap:8px;grid-column:1/-1;margin-bottom:6px}
.chess-app .ch-profile-appearance .ch-seg2{align-self:flex-start}
.chess-app .ch-profile-appearance .ch-seg2-btn{display:flex;align-items:center;gap:8px;padding:0 16px}
.chess-app .ch-profile-reset{min-height:44px;padding:0 14px;margin-top:20px;font-size:12px;flex-direction:row}
.chess-app .ch-profile.is-compact .ch-profile-nav{padding:12px 16px;gap:12px}
.chess-app .ch-profile.is-compact .ch-brand{width:76px;height:28px}
.chess-app .ch-profile.is-compact .ch-brand-title{font-size:24px}
.chess-app .ch-profile.is-compact .ch-profile-nav .ch-btn{padding:0;width:44px;justify-content:center}
.chess-app .ch-profile.is-compact .ch-profile-nav .ch-btn span{display:none}
.chess-app .ch-profile.is-compact .ch-profile-scroll{padding:20px 14px}
.chess-app .ch-profile.is-compact .ch-profile-layout{grid-template-columns:1fr;gap:28px}
.chess-app .ch-profile.is-compact .ch-profile-preview{position:static;max-width:400px;width:100%;justify-self:center;padding:20px}
.chess-app .ch-profile.is-compact .ch-profile-heading h1{font-size:30px}
.chess-app .ch-profile.is-compact .ch-collection-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.chess-app .ch-profile.is-compact .ch-board-choice-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.chess-app .ch-profile.is-compact .ch-profile-prefs{grid-template-columns:1fr}
.chess-app.ch-no-coordinates .ch-coord{display:none}
.chess-app.ch-no-markers .ch-dot,.chess-app.ch-no-markers .ch-ring{display:none}
.chess-app.ch-no-motion *,.chess-app.ch-no-motion *::before,.chess-app.ch-no-motion *::after{animation:none!important;transition:none!important}
`;
