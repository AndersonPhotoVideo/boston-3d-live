# Motion in this folder

`moves.bin` holds body motion made with [Kimodo](https://github.com/nv-tlabs/kimodo) by NVIDIA (model Kimodo-SOMA-RP-v1, through NVIDIA's public demo, December 2026), then cut, fitted to our 19-bone figures and packed. Kimodo's code is under the Apache License 2.0; the model is under the NVIDIA Open Model License.

# The test lead in box/

`box/mack.glb` is Male_Adult_06 from the [Microsoft Rocketbox Avatar Library](https://github.com/microsoft/Microsoft-Rocketbox), Copyright (c) 2020 Microsoft, MIT License, through the glTF conversion [rocketbox-threejs](https://github.com/ch-bas/rocketbox-threejs) 0.3.0, Copyright (c) 2026 bassem chagra, MIT License. We cut the face shapes to 26, shrank two textures and added shade inside the mouth. `box/moves.bin` holds 19 clips made from the same library's motion. The licence text is in `box/LICENSE.txt`. `vendor/three-addons/libs/meshopt_decoder.module.js` is from [meshoptimizer](https://github.com/zeux/meshoptimizer) by Arseny Kapoulkine, MIT License. Shown only with `?lead=box`.
