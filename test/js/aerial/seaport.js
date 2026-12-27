import { ica } from './ica.js';
import { hood } from './hood.js';
import { childrens } from './childrens.js';

// Fan Pier and Fort Point Channel landmarks built by hand (every one is `wide`, so the map records they replace stay as
// zero-height placeholders and keep the random sequence of every building after them).
export const seaport = [...ica, ...hood, ...childrens];
