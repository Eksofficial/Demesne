# Recorded samples

Drop files here and run `node ../tools/make_default_project.js` (from this folder), then commit the regenerated `default_project.json/.js`.

- `<soundname>.ogg` (or `.wav`, `.mp3`) replaces that synthesised sound. A missing file leaves the synth in place. Ship OGG Vorbis (`ffmpeg -i in.wav -c:a libvorbis -q:a 4 out.ogg`), not WAV.
- Several takes: `<soundname>_1.ogg`, `<soundname>_2.ogg` ... or `<soundname>-001.wav` ... They play in random order, never the same take twice in a row.
- Files named after what they are can be mapped in the `ALIAS` table at the top of the samples block in `tools/make_default_project.js` (for example `axe_chop` -> `chop`, `sheep` -> `bleat`, `cow` -> `moo`, `sword_whoosh` -> `slash` and `whoosh`).

`[x]` = a recording is wired in, `[ ]` = still the synthesised sound.

## Loops (should join seamlessly)

- [x] `crickets_loop`
- [x] `fire_loop`
- [ ] `house_loop`
- [ ] `mill_loop`
- [x] `mine_loop`
- [ ] `music_dance`
- [x] `music_dusk`
- [x] `music_main`
- [x] `rain_loop`
- [x] `river_loop`
- [x] `wind_loop`
- [x] `wind_soft_loop`

## One-shots (2 to 4 takes of anything heard often)

- [x] `bird`
- [x] `bleat`
- [ ] `blip_ada`
- [ ] `blip_bram`
- [ ] `blip_default`
- [ ] `blip_wren`
- [x] `buy`
- [x] `cat`
- [x] `chop`
- [ ] `clang`
- [x] `coin`
- [ ] `combo`
- [x] `crack`
- [ ] `creak`
- [ ] `deny`
- [x] `dig`
- [ ] `door`
- [ ] `drip`
- [ ] `fall`
- [ ] `find`
- [x] `gob`
- [x] `gobdie`
- [ ] `gobhit`
- [ ] `harvest`
- [x] `hurt`
- [ ] `level`
- [x] `mine`
- [x] `moo`
- [x] `owl`
- [ ] `pet`
- [ ] `plant`
- [ ] `pop`
- [x] `quack`
- [x] `rooster`
- [x] `slash`
- [ ] `snip`
- [ ] `splash`
- [ ] `stack`
- [ ] `step_dirt`
- [ ] `step_grass`
- [ ] `step_stone`
- [ ] `step_wood`
- [ ] `thud`
- [ ] `thunder`
- [ ] `tick`
- [ ] `warm`
- [x] `water`
- [x] `whoosh`
