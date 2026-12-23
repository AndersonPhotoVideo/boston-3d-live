import { westendTowers } from './westend-towers.js';
import { westendHospital } from './westend-mgh.js';
import { westendLiberty } from './westend-liberty.js';
import { westendCambridge } from './westend-cambridge.js';
export const westend = [...westendLiberty, ...westendHospital, ...westendTowers, ...westendCambridge];
