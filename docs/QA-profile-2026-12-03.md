# Profile and supplied collections — v1.2.0

## Delivered

- Original Junior logo rendered without its white background. Source orange/navy RGB values retained through a native SVG clip; white facial details retained. Navbar mascots removed; Junior Chess typography emphasized.
- Profile page accessible from setup navbar, game navbar and settings/menu. Live board preview, six collections, fifteen boards, independent 2D/3D view, light/dark UI, sound, move animation, coordinates and legal markers. Reset restores defaults without restarting the attempt.
- Five supplied collections: Classic, Cyborg, Knights, Robotchalar, Chelovechki. All 60 pieces, five illustrated boards, five flat boards and five illustrative reference views imported. Existing collection and five boards remain.
- New `profile-personalization.zip`: all 25 assets imported (10 avatars, five frames, five covers, five decorative medals). Nickname, avatar and frame appear in the game; live identity preview displays cover and medal. Medals are explicitly cosmetic, not earned achievements.
- Both game mode cards use identical banner/content geometry. Light UI follows Junior white/cool-gray/orange; dark UI retains Origins graphite/gold. Mobile PvC banner visibility fixed against an obsolete higher-specificity selector.
- Transparent margins normalized in derived piece assets; larger role-aware sizing applied in 2D/3D. Original source files are untouched.
- Settings persist in mounted-session React state only. Active clocks and AI pause in Profile and resume when returning. No backend/profile account or storage added.

## Source preservation

Original ZIP archives and source logo PNG are untouched. Derived WebP copies retain artwork and use smaller dimensions/encoding for the standalone bundle. The 75 collection assets and 25 personalization assets have source hashes and output sizes in their respective manifests. Piece crops use the supplied content bounds; independent review found only negligible alpha1–5 edge noise outside them (at most1.22 equivalent opaque pixels per1024-square source), with no meaningful artwork loss. Decorative border widths adapt to available space, preserving square hit targets. No missing piece designs were found, so replacement illustrations were unnecessary.

## Verification

- Unit tests: **186 passed**, 0 failed, including complete personalization assets and actual alpha footprints across all60 imported pieces.
- Existing Chrome UI suite: **69 passed**, 0 failed on the final isolated run. An earlier concurrent run had one timing-sensitive AI-exit assertion fail; rerun without competing browser suites passed, with no runtime changes to that behavior. Full error stacks now appear in test failures.
- `scripts/profile-qa.mjs`: six viewport sizes (1530x730, 1024x600, 800x600, 390x844, 360x640, 360x560); navigation, controls, reset and game retention. Six distinct complete collections, fifteen board choices, all 64 hit targets per collection, paused clock and AI, decorative-frame promotion, 2D/3D play, Russian/English labels. Browser errors: **0**.
- Code review: preview-artwork specificity, compact Back accessibility and mobile banner specificity findings fixed; no outstanding important findings. New personalization hashes and original-color logo clip also reviewed.
- Final setup layout suite: eight viewports, both modes, navbar controls and no settings/Start overlap passed after the compact mobile mode-card adjustment.
- `scripts/personalization-qa.mjs`: five responsive viewports, both UI themes, equal-size loaded banners, original-color logo structure, all25 choices plus removal options, nickname, game identity and reset. All32 pieces loaded and larger in all6 collections in both2D/3D; browser errors0. Screenshots under `output/playwright/personalization-*.png` and `pieces-*.png`.
- Subsequent mode-banner revision adds four original generated illustrations, with12 responsive/theme layout checks passing; see `mode-banners-2026-12-03.md`.
- Subsequent in-game sizing correction increases the imported pieces' visible dimensions; measured Cyborg pawn is approximately40% larger. See `piece-readability-2026-12-03.md` for sizes and interaction verification.
- `npm run handoff`: build, LMS contract, classic and automatic JSX runtimes passed after the piece-size correction. Artifact is **4,168,442 bytes** (3.98 MiB), under the 10 MiB contract limit. The old1.5 MiB soft design budget warning is expected with the additional image collections.
- `dist/chess.jsx` and `handoff/Chess-GameLab.jsx` SHA-256: `234be87d74d90ed6a964270c1605f4c689a246e1b457fec41c23da539ce29b49`.
- Localhost screenshots verified from the live server: `output/playwright/revision-final-live-dark.png` and `revision-final-live-light.png`. Final mobile/desktop piece screenshots cover every collection and both views.

Chrome headless/emulated viewport verification, not physical-device testing. Runtime is still a React-only single JSX game; CSS perspective supplies the 3D view. Preview simulates LMS persistence.
