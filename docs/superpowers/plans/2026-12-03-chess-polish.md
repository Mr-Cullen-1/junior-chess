# Chess Origins / Junior implementation plan

**Goal:** A coherent, playable chess game, primarily styled after Chess Origins with Junior identity.
**Architecture:** Retain the tested chess engine, AI and LMS callback contract. Refine the existing React UI, use CSS perspective for the supplied 3D piece artwork, and keep the entire game embeddable as one JSX file.
**Tech stack:** React 18, scoped CSS, Web Audio, esbuild, existing Chrome automation.
**Spec:** User selected a combination of both supplied references, then explicitly prioritized Chess Origins. Dark graphite, warm wood, restrained gold, translucent panels; Junior logo and mascot. Light theme remains optional.

## Constraints
- No runtime dependencies other than React, network calls or persistent browser storage in the game.
- Preserve PvP and all three AI levels, clocks, undo, hint, promotion, review and attempt reporting.
- Browser identity and localhost preview must work. No publishing or Git push requested.
- Existing untracked themes archives are user files; preserve them.

## Tasks
- [x] Refine tokens, setup hierarchy, HUD, dialogs, icons and responsive layouts against supplied reference images.
- [x] Implement distinct projected 3D and flat 2D boards, correct pointer/drag mapping, movement and reduced-motion behavior.
- [x] Replace preview title and favicon, add browser/share metadata and coherent cover; provide functional standalone exit screen.
- [x] Verify engine tests, desktop/mobile browser interactions, all modes, accessibility, built JSX contract and built JSX runtime. Capture final screenshots and update handoff.

## Review focus
- Projected square hit testing at the top/bottom and after board flipping.
- Narrow/short viewports and changing size during a game.
- Switching appearance must preserve position, turn, clock and attempt identity.
- Modals, keyboard navigation, pause and reduced-motion settings.
- Mock host is not evidence of a real LMS backend save.

## Baseline
- 182 unit tests passed before edits.
- Main menu artwork stretched to fill oversized cards; strong pastel outlines obscure hierarchy.
- 3D mode only switched sprites; board remained flat.
- Preview HTML title was "chess preview", with no favicon metadata.
- Sandbox prevents esbuild parent directory discovery; authorized local build/browser commands use expanded execution permissions.

## Final evidence
- `npm test`: 182 passed, 0 failed.
- `npm run test:ui`: 69 passed, 0 failed (nine viewport sizes, input methods, clocks, AI, attempt callbacks, animations).
- `npm run test:visual`: seven viewport sizes passed, including projected drag, all 64 cell hit targets, both views, five board themes and unchanged attempt identity; no browser exceptions.
- `npm run handoff`: contract passed; built JSX ran in classic and automatic JSX runtimes.
- Read-only independent review: no important actionable findings; additional short landscape gameplay probes passed.
- Localhost title confirmed; favicon and cover HTTP 200. Server remains running.
- Final report: `docs/QA-2026-12-03.md`.
