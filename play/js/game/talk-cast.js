import { PACKS, FIT } from './talk-lines.js';
import { MORE } from './talk-clips.js';
import { WILD_PACKS, WILD_FIT, WILD_CLASS, WILD_LINES, WILD_SCENES } from './talk-wild.js';
import { CORNER_PACKS, CORNER_SAID } from './corner-folk-voices.js';

const CLASS = { b: 'm', y: 'm', w: 'w', o: 'o', n: 'n' }, TOURIST = { t1: 'm', t2: 'w', t3: 'o' }, AFTER = PACKS.length + MORE.length;
const placed = c => [c[0] + AFTER, c[1], c[2], c[3]];

export const NAMES = [...PACKS, ...MORE, ...WILD_PACKS, ...CORNER_PACKS];
export const CORNER = Object.fromEntries(Object.entries(CORNER_SAID).map(([id, said]) => [id, new Map(said.map(([text, c, cues]) => [text, { clip: [c[0] + AFTER + WILD_PACKS.length, c[1], c[2], c[3]], cues }]))]));
export const suits = (fig, voice) => !!(FIT[fig]?.includes(voice) || WILD_FIT[fig]?.includes(voice));
export const figsFor = voice => Object.keys(FIT).filter(f => suits(f, voice));
export const classFor = voice => WILD_CLASS[voice] || TOURIST[voice] || CLASS[voice[0]];
export const WILD = WILD_LINES.map(([key, tag, turns]) => ({ key, tag, wild: true, turns: turns.map(([cls, text, clip, voice, cues]) => ({ cls, text, clip: placed(clip), voice, cues })) }));
export const WILD_TALKS = WILD_SCENES.map(([id, cast, when, text, said]) => [id, cast, when, text, said.map(([clip, cues]) => ({ clip: placed(clip), cues }))]);
