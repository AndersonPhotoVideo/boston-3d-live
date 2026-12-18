# Aerial detail

Buildings that hold up from the air. Trinity Church (`js/trinity.js`) is the standard of detail.

| File | Holds |
|---|---|
| `kit.js` | shapes, walls, roofs, mouldings. Read its comments first, they are the manual |
| `facade.js` | the window shader: one quad draws a whole elevation, filtered so it never shimmers |
| `index.js` | swaps each hero building between three versions by on-screen error |
| `harbour.js` | downtown waterfront heroes (`civic` coordinates) |
| `prudential.js` | Prudential Center and Copley Place heroes (`backbay` coordinates) |
| `fabric.js` | `dress()`: ordinary towers, blocks and roofs in every district |

## Rules
- Real buildings only, from real photos. Never invent a feature, never use generated pictures.
- Shape what changes the outline or casts a shadow: setbacks, crowns, piers, parapets, roof plant, chimneys.
  Leave anything finer than about 20 cm to the window shader.
- `k.lod`: 0 close, 1 from the air, 2 far. The outline must match in all three, so a swap never shows.
  Budgets per hero: about 25,000 / 8,000 / 800 triangles. Less is better when it looks the same.
- No `Math.random` (use `rng(seed)`), no image files, no new libraries, no new materials.
- Colours are daylight surface colours and the sun is warm, so pick them slightly cooler and
  less saturated than a sunny photo shows.
- Mirror glass: `refl` .7 to .95 with a fairly light tint. Ordinary office windows: .2 to .45, dark tint.

## See your work
```
python _tools/topdown.py civic 600 120 400 [--rings]      overhead photo + footprints + their data
python _tools/aerial.py mylabel --mine harbour longwharf  fixed bird's-eye camera
python _tools/aerial.py mylabel --mine harbour spot=harbor,560,260,60,-30,-20   place,x,z,height,heading,pitch
```
Heading 0 looks north (-Z), 90 looks east (+X). Pictures land in `_review/`.
Places: `harbor` and `cityhall` (civic), `prudential` and `trinity` (backbay), and the rest in `_tools/aerial-views.json`.
Map photos: MassGIS. Footprints: OpenStreetMap contributors, ODbL.
