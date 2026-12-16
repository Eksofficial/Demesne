# Demesne

A cozy 14th-century farming game that runs in the browser (three.js).

## Play
Open `game/index.html` through any local web server, for example:

```
cd game
python3 -m http.server 8000
```

then visit http://localhost:8000. Opening the file directly from disk will not load the models.

## Folders
- `game/` – the playable build: `index.html`, the model loader, the models packed as base64 in `mdl/`, and textures in `tex/`.
- `source-models/` – the original `.glb` models the packed ones were made from.
- `patches/` – the scripts the build was made with. `build.sh` applies `p13.py` to `p27.py` in order, starting from `base/index_v15.html`. The scripts use absolute paths from the machine they were written on, so they are kept as a record rather than a one-click build.

## Credits
- 3D models: KayKit (Kay Lousberg) and Quaternius, both released under CC0.
- three.js, GLTFLoader and SkeletonUtils: MIT licence, © three.js authors.
- Sounds and music are synthesised in the browser by the game itself.
