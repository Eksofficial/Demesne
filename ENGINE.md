# How Demesne runs without an engine

There is no Unity/Godot/Unreal. A browser page is the runtime, and **three.js r128** (a rendering library, not an engine) is the only dependency. Everything else is written for this game.

## What three.js gives us
Scene graph, meshes/materials, cameras, `WebGLRenderer`, the GLTF loader and `SkeletonUtils`. It does **not** give us a game loop, input, physics, collision, saving, UI, audio, AI or cutscenes.

## What the game code does itself (`game/index.html`)
- **Loop.** One `requestAnimationFrame` callback. Each frame: read input → advance time of day/weather → update the player, villagers, animals, goblins → camera → render.
- **State.** A single object `S` (day, minutes, coins, tiles, friendships, story flags, occult state…). `saveGame` serialises it to `localStorage` as JSON; loading restores it.
- **World.** Procedural: a height function `hgt(x,z)` (layered noise) shapes terrain; trees, rocks, grass are generated and instanced in chunks around the player. Tree crowns are drawn as swaying, camera-facing leaf cards (`game/mods/leaftrees.js`) laid over the surface of the voxel crown.
- **Collision.** Hand-written circles/boxes in a `solids` list; the player slides along them. No physics engine.
- **Interaction.** Every frame `targetInfo()` asks each registered prompt function (`EXTRA_T`) whether something is in reach; the best one becomes the "Use" action. `act()` → `finishAct()` carries it out.
- **Rendering.** The scene renders to an offscreen target; a custom depth pass adds fog, outlines and dithering, and a final pass adds tilt-shift / CRT effects. Pixel scale is set by render-target size.
- **Models.** Previously baked `.glb` data. Now **voxel generators** (`game/vox/*.js`): a model is a 3D grid of colours turned into a mesh with baked ambient occlusion. Characters are `SkinnedMesh` rigs with the same bone/animation names the game already used, so game code didn't change.
- **UI.** Plain DOM + CSS. Dialogs are `<div class="dlg">` elements shown/hidden by `openDlg`/`closeDlg`.
- **Audio.** WebAudio. Sounds were synthesised in code; `game/audio/` adds a small middleware (3D emitters, reverb zones, occlusion, random containers) plus an authoring tool (`audio/studio.html`).
- **Cutscenes.** `playCine(shots)` — a list of timed camera moves with captions.

## Mods (how the story/systems code is added)
`game/mods/*.js` push functions onto `DEMESNE_MODS`. At the end of the game's closure the page re-evaluates them *inside* it, so a mod can read and replace any game function (`overnight`, `tickVill`, `talkTo`, `act`, `renderJournal`…). Narrative (`story.js`), systems (`systems.js`), people (`villagers.js`), the occult layer (`occult.js`) and the UI skin (`ui.js`) all live there.
