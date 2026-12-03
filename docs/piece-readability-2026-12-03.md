# In-game piece readability correction

The supplied Cyborg screenshot showed that trimming transparent margins alone was insufficient: the tall/narrow sprites were still rendered at 74% cell height for pawns and 80–94% for other pieces. Their visible width remained small.

Imported collections now render at 104% (pawn), 110% (rook), 114% (knight), 117% (bishop), 121% (queen), 124% (king) of square height, preserving original aspect ratio and artwork. Tall pieces can rise above their square as board pieces do; the top rank is capped by the available frame. Maximum width stays within the file, and decorative art never receives pointer events. A subtle light edge and contact shadow separate dark pieces from textured boards. Drag previews use the same role sizes. Original flat icon collection retains its existing sizing.

Measured Cyborg pawn in the same 74px square: before 29.5×54.75px, after 41.47×76.95px (approximately40% larger in each dimension). Screenshots: `output/playwright/piece-size-before.png` and `piece-size-after.png`.

Verification:

- `personalization-qa.mjs`: all six collections, both 2D/3D views, desktop/mobile; 32 pieces loaded, rendered dimensions bounded, all64 square hit targets accessible. Existing identity/theme/reset checks passed.
- Cyborg 1912×913 and390×844 in both views: enlarged drag ghost, mouse drag, click moves, capture, undo and flipped rendering passed. Screenshots: `large-pieces-*-flipped.png`.
- Build, LMS contract and classic/automatic JSX runtimes passed. Localhost and offline preview updated.
- Handoff: 4,168,442 bytes; SHA-256 `234be87d74d90ed6a964270c1605f4c689a246e1b457fec41c23da539ce29b49`.

Source ZIPs, sprites and board artwork unchanged. Verification uses Chrome with emulated viewport sizes.
