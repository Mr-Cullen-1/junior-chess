# Profile and theme collections implementation plan

**Goal:** Add the supplied piece/board collections, a usable personalization page, and an Origins-styled navbar without its mascot.

**Architecture:** Keep Game as the owner of session settings. Profile is an internal page and pauses an active attempt until returning. Piece collection and board presentation (2D/3D) are independent. Import optimized copies at build time; preserve all source archives. No runtime network or persistence.

**Tech stack:** Existing React, scoped CSS, esbuild, Sharp asset processing and Chrome QA.

## Decisions and constraints

- User explicitly requested implementation and authorized adapting the navbar logo. This overrides the old white-logo-badge instruction in CLAUDE.md.
- Keep existing five boards and original 2D/3D pieces. Add five collections (60 pieces), five plain boards and five illustrated boards.
- Use original artwork; no missing pieces were found. Derived copies change size/encoding only. Board artwork uses calibrated grid boundaries so hit targets match the depicted grid.
- Use a full Profile page with instant preview, separate collection/board selection, light/dark, 2D/3D, audio, motion, coordinates and legal-move markers. Settings last for this mounted game session, per LMS contract.
- Keep all UI text in Uzbek, Russian and English. No new runtime packages. Bundle stays below 10 MiB.

## Tasks

- [x] Inventory and import assets with an auditable source/output manifest; verify all 60 pieces and 10 boards.
- [x] Add reusable themed Junior brand and remove navbar mascots; emphasize Junior Chess typography.
- [x] Add Profile navigation, preview, collection/board controls and session preferences; preserve game/attempt state and pause clocks/AI.
- [x] Integrate imported board textures and piece collections into board, promotion, captured pieces and menus.
- [x] Verify mobile/desktop Profile, every collection/board, selection retention, keyboard access, paused clocks, 2D/3D play, existing UI tests and standalone LMS artifact.

## Review focus

Profile during AI search or a timed game; resizing and scrolling on 360 px screens; switching collections during promotion; light/dark logo contrast; imported board alignment at all 64 square centers; no source archive modifications.
