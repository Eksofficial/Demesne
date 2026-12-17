# Demesne roadmap

Goal: stop it feeling like a generic cozy-farming template. Give it a point of view (1340, the year before the Plague),
a look that is ours, and a world that answers back.

## 1. Visual direction (in progress)
Voxel diorama, generated in code (no stock asset packs). Prototype: `game/proto/farmyard.html`
(serve `game/` with any static server, open `/proto/farmyard.html`; `?t=1..4` time of day, `?px=1..4` pixel size).
- [x] Voxel core + mesher with baked ambient occlusion (`proto/vox.js`)
- [x] Farmyard prototype: terrain, river, cottage, well, fire pit, field, fence, trees, villagers, animals
- [x] Depth fog with pooled mist, sun haze, silhouette outline, tilt-shift, bloom, dither
- [x] Time of day: morning, golden hour, dusk, night (windows and fire take over)
- [ ] Decide: keep this look? Tune pixel size, palette, haze
- [ ] Port the main game's world onto voxel models (replace the KayKit / Quaternius models)
- [ ] Voxel versions of the remaining props: mill, mine, shrine, standing stone, boat, animals (cow, horse)

## 2. UI: parchment and ink
- [ ] Replace the brown web-panel look with parchment, ink and stitched cloth
- [ ] Pixel font, hand-written journal entries instead of stat boxes
- [ ] Top bar that collapses to icons

## 3. World systems
- [ ] Rain fills the river and floods the low field
- [ ] Goblins raid unfenced crops and creep back after a few nights
- [ ] Soil that remembers: Gran's old plots grow better
- [ ] Woodpile and fire matter for survival, not just a counter

## 4. Villagers
- [ ] Daily schedules and a secret each (Ada at the quarry, Bram at the weir, Wren at the shrine at dusk)
- [ ] React to what the player does; one remembered detail per person instead of heart meters

## 5. Story and tone
- [ ] The Plague as a quiet undercurrent: a cough, a cart that doesn't come, someone gone one morning
- [ ] Tithe versus winter: the lord's share against feeding yourself
- [ ] Gran's note as a real mystery, one piece revealed per season
- [ ] Replace the checklist charter with scenes; finishing the bridge changes the world
- [ ] One set piece per season: first frost, harvest feast, a wake

## Open question
Tone: gentle with a shadow, or properly dark? Decides the palette and how early the Plague shows.
