# Recorded samples

Drop files here, named after the sound they replace. Then run `node ../tools/make_default_project.js` (from this folder) and commit the regenerated `default_project.json/.js`.

- `name.ogg` (or `.wav`, `.mp3`) replaces the synthesised sound `name`. OGG is smallest.
- Several takes: `name_1.ogg`, `name_2.ogg`, `name_3.ogg` ... The game plays them in a random order and never the same take twice in a row. Each take keeps the sound's small random pitch shift.
- A missing file leaves the synthesised sound in place, so you can add files one at a time.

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

## One-shots (give 2 to 4 takes of anything heard often)

- [ ] `bird`
- [ ] `bleat`
- [ ] `blip_ada`
- [ ] `blip_bram`
- [ ] `blip_default`
- [ ] `blip_wren`
- [ ] `buy`
- [ ] `chop`
- [ ] `clang`
- [ ] `coin`
- [ ] `combo`
- [ ] `crack`
- [ ] `creak`
- [ ] `deny`
- [ ] `dig`
- [ ] `door`
- [ ] `drip`
- [ ] `fall`
- [ ] `find`
- [ ] `gob`
- [ ] `gobdie`
- [ ] `gobhit`
- [ ] `harvest`
- [ ] `hurt`
- [ ] `level`
- [x] `mine`
- [ ] `moo`
- [ ] `owl`
- [ ] `pet`
- [ ] `plant`
- [ ] `pop`
- [ ] `quack`
- [ ] `rooster`
- [ ] `slash`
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
- [ ] `water`
- [ ] `whoosh`

## Music

- [x] `music_main` (day) and [x] `music_dusk` (dusk and night) cross-fade by the hour.  `music_dance` is the fair's tune, still synthesised.
