# Street voices

- Every line in `js/game/talk-lines.js` was written for this game.
- The voices are synthetic. They were made on a local PC with VoxCPM2 by OpenBMB (Apache License 2.0, https://github.com/OpenBMB/VoxCPM), each one invented from a written description. No recording of a real person was used as a source and no voice was cloned.
- To make them again: `_tools/talk_script.txt` (the lines), `_tools/talk_voices.py` (speaks them), `_tools/talk_pack.py` (checks, cuts and packs them).
- Conversations (`js/game/talk-scenes.js`), encounter lines (`js/game/chaos-lines.js`) and rewritten street lines live in `street-2.bin`, `talk-*.bin` and `folk-*.bin`, listed in `js/game/talk-clips.js`. Same tool, same rules. Each character's first take, itself invented from a written description, is the reference for the rest of that character's lines, so one person keeps one voice.
- To add or change those: edit the lines, then `_tools/talk_add.py speak` and `_tools/talk_add.py pack`. It leaves the four first packs alone. Do not run the `pack` mode of `_tools/talk_pack.py` for them.
