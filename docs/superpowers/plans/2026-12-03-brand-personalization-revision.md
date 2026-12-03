# Brand, banners and personalization revision

User correction takes precedence over earlier design choices: keep original Junior orange/navy logo colors and remove only its white background. Light UI follows supplied Junior GameLab reference (white surfaces, cool gray canvas, orange actions); dark UI retains Chess Origins graphite/gold. Both mode cards use real supplied wide banner assets and identical geometry.

- [x] Normalize transparent piece padding in derived assets, use larger role-aware board sizing and verify visible footprints in every collection, 2D/3D and mobile.
- [x] Replace recoloring SVG filter with an original-color logo and a native SVG transparency mask. Preserve white facial details; original raster stays untouched.
- [x] Import all25 personalization assets from the new ZIP with a source manifest. Add avatar10/frame5/cover5/medal5 selection and removal options; nickname and session-only state. Medals are decorative choices, not earned achievements.
- [x] Reuse supplied3:1 cover banners for uniform mode cards. Make light/dark UI decisions explicit rather than a shared gold palette. Keep existing gameplay modes, collections and boards.
- [x] Verify screenshots in both themes and compact desktop/mobile; all personalization choices; larger piece footprints; engine/UI/contract checks; refresh standalone artifact and localhost.

No changes to original archives. Runtime remains React-only, offline, no storage or network. Avoid adding fake profile statistics or achievements.
