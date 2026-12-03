# Checkmate presentation

User request: let the player see and understand checkmate before opening the final result dialog.

The final move completes first (260ms existing movement). The defeated king then leans, its square receives a bounded pulse, and the final moved piece has an accent highlight. A non-interactive board announcement appears after350ms: game over, checkmate, winning color, and a short explanation. It sits in the opposite half from the defeated king, including flipped boards. The result dialog opens after3000ms of visible time. Result can be opened earlier explicitly; reopening it after board review is immediate.

The presentation is separate from game completion. Engine moves are already disabled, the clock stops, and the single LMS end callback is emitted immediately. The reveal is keyed by attempt ID and cleans up on restart/unmount. Hidden-tab time does not consume the delay. Opening profile/menu suspends the presentation; returning continues the remaining visible time. Both reduced-motion and the Profile animation preference use a static king/marker/banner with the same reading time. Text is available in Uzbek, Russian and English, with a live-region announcement including the explanation.

Implementation: `useCheckmateReveal.js`, Board presentation classes, `checkmate.css.js`, existing Game outcome/modal wiring. No new runtime dependency or image assets.

Verification:

- New browser test first failed against the old immediate modal behavior, then passed after implementation.
- 186 existing unit tests passed; 69 existing Chrome UI checks passed.
- `npm run test:checkmate` covers reveal-before-modal, animation/reduced motion/Profile motion off, four viewport sizes, light/dark, original/Cyborg collections,2D/3D, all three languages, no overlap with the mated king, accessible explanation, immediate single callback, stopped clock, hidden-tab/Profile pause, replay/unmount cleanup, manual skip and immediate result reopen.
- Code review found the menu/Profile budget reset and missing screen-reader explanation; both were corrected and covered in the final targeted QA.
- Screenshots: `output/playwright/checkmate-reveal-*.png`.
- Live localhost Uzbek reveal and delayed modal verified: `output/playwright/checkmate-final-live-uz.png`.
- Final build, contract and both JSX runtimes passed. Offline preview refreshed. Handoff:4,173,507 bytes, SHA-256 `e4d94521c93812049f7d06fb2224536a3d90055d1f60ef86085db8c8691e5fa5`.

Only checkmate uses this extra stage; the existing other-end-reason dialogs remain as before.
