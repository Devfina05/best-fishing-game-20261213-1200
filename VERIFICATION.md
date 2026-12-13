# Self-check (verify pass)

- Headless Chromium play-test (seed 11, real keyboard input): title → aim →
  charge cast → waiting → bite → strike → tension fight → catch card landed.
  Console errors: none. Help screen opens and closes.
- Screenshots are real browser renders of `?shot=cover|shop|title|catch&seed=7`
  at 1280×800 JPEG, each under 256 KiB; cover shows water, line, a jumping
  Velvet Koi on the line, caught 7 and creel 5/6; shop shows the day's catch
  log and "Day 2 was worth 164 shells".
- No `http`/`https` references under `game/`; all assets are code-drawn or
  WebAudio-synthesised, zero network requests.
- `node main.ts` run twice with `MAKEFUN_OUTPUT_DIR`: outputs byte-identical,
  `dossier.json` 600,316 bytes (cap 1.5 MiB).
- `vendor/makefun-game.ts` is the kit copy, unchanged.
