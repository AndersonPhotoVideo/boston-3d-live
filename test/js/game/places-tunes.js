import { TRACKS } from './sound-music.js';

export const drawl = name => { const slow = name + '~'; if (!TRACKS[slow] && TRACKS[name]) TRACKS[slow] = { ...TRACKS[name], bpm: Math.round(TRACKS[name].bpm * .8) }; return TRACKS[slow] ? slow : name; };
const bar = text => text.trim().split(/\s+/).map(t => t === '.' ? null : t === '-' ? -1 : +t);

Object.assign(TRACKS, {
  bar: { bpm: 138, div: 3, steps: 6, swing: 0, root: 57, chords: [[0, 4, 7], [0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14], [5, 9, 12], [0, 4, 7], [7, 11, 14]], lead: 'squeeze',
    tune: [bar('12 . 7 4 . 7'), bar('12 . 14 16 . .'), bar('17 . 16 14 . 12'), bar('7 . 12 . . .'), bar('11 . 14 17 . 14'), bar('12 9 5 9 . .'), bar('4 7 12 16 . 14'), bar('11 7 . . . .')], bass: 'oom', drums: { kick: '100100', clap: '000100' }, strum: '010010' },
  bar2: { bpm: 104, div: 4, steps: 8, swing: .3, root: 52, chords: [[0, 4, 7, 10], [0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17], [5, 9, 12, 15]], lead: 'reed',
    tune: [bar('. 7 10 12 . 10 7 .'), bar('3 4 . 0 . . . .'), bar('. 9 12 15 . 12 9 .'), bar('10 7 4 3 0 . . .'), bar('14 . 14 17 . 14 11 .'), bar('12 9 5 . 3 4 . .')], bass: 'walk', drums: { kick: '10000100', snap: '00100010', hat: '10011001' }, strum: '00010001' },
  club: { bpm: 123, div: 4, steps: 8, swing: 0, root: 57, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], lead: 'glass',
    tune: [bar('12 . 15 . 19 . 15 .'), bar('. . 12 . 10 . 12 .'), bar('8 . 12 . 15 . 12 .'), bar('. 10 . 14 . 17 . .')], bass: 'drive', drums: { kick: '10101010', clap: '00100010', hat: '01010101' }, strum: '00100100' },
  kitchen: { bpm: 96, div: 3, steps: 6, swing: 0, root: 60, chords: [[0, 4, 7], [7, 11, 14], [7, 11, 14], [0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14], [0, 4, 7]], lead: 'squeeze',
    tune: [bar('4 . . 7 . .'), bar('5 4 2 -1 . .'), bar('2 . . 5 . .'), bar('4 2 0 . . .'), bar('9 . . 12 . 9'), bar('7 . 4 0 . .'), bar('2 4 5 2 . .'), bar('0 . . . . .')], bass: 'oom', drums: {}, strum: '011011' },
  lab: { bpm: 108, div: 4, steps: 8, swing: 0, root: 55, chords: [[0, 4, 8], [1, 5, 9], [0, 4, 8], [-1, 3, 7]], lead: 'glass',
    tune: [bar('0 4 8 12 . 8 . .'), bar('1 5 9 13 . . . .'), bar('12 8 4 0 . 4 . .'), bar('. 11 . 7 . 3 . .')], bass: 'pulse', drums: { tock: '10101010', wood: '00000011' }, strum: '' },
  shop: { bpm: 112, div: 4, steps: 8, swing: .12, root: 62, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [7, 11, 14, 17]], lead: 'mute',
    tune: [bar('. 11 . 7 . 4 . .'), bar('. 7 . 4 . 0 . .'), bar('. 9 . 12 . 9 5 .'), bar('14 . 11 . 7 . . .')], bass: 'walk', drums: { kick: '10001000', snap: '00100010', hat: '01010101' }, strum: '00010010' },
  reel: { bpm: 116, div: 3, steps: 6, swing: 0, root: 55, chords: [[0, 3, 7], [0, 3, 7], [-2, 2, 5], [0, 3, 7], [3, 7, 10], [-2, 2, 5], [0, 3, 7], [-2, 2, 5]], lead: 'reed',
    tune: [bar('12 10 7 3 5 7'), bar('12 . 15 14 12 10'), bar('10 7 5 2 5 7'), bar('3 5 7 0 . .'), bar('15 14 12 15 19 15'), bar('14 12 10 5 7 10'), bar('12 10 7 3 5 3'), bar('2 -1 2 0 . .')], bass: 'oom', drums: { kick: '100100', wood: '001001' }, strum: '011011' },
  lounge: { bpm: 84, div: 4, steps: 8, swing: .3, root: 53, chords: [[0, 4, 7, 11], [2, 5, 9, 12], [-2, 2, 5, 9], [0, 4, 7, 11]], lead: 'glass',
    tune: [bar('. . 11 . 7 . 4 .'), bar('. 9 . 12 . . . .'), bar('14 . 9 . 5 . 2 .'), bar('. 4 . 7 11 . . .')], bass: 'walk', drums: { hat: '00100010', snap: '00001000' }, strum: '00010000' },
  airy: { bpm: 92, div: 4, steps: 8, swing: 0, root: 60, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [2, 5, 9, 12]], lead: 'glass',
    tune: [bar('11 . . . 7 . . .'), bar('. . 16 . . . 12 .'), bar('7 . . 4 . . . .'), bar('. . 9 . . . . .')], bass: 'pulse', drums: { hat: '00100010' }, strum: '' },
  haze: { bpm: 68, div: 4, steps: 8, swing: .25, root: 50, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [0, 4, 7, 11], [2, 5, 9, 12]], lead: 'glass',
    tune: [bar('. . 11 . 9 . 7 .'), bar('. . . . 12 . . .'), bar('. 4 . 7 . . . .'), bar('9 . . 5 . . . .')], bass: 'walk', drums: { kick: '10000010', snap: '00001000' }, strum: '00010000' },
});
