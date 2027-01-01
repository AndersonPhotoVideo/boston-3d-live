import { westendTowers } from './westend-towers.js';
import { westendHospital } from './westend-mgh.js';
import { westendLiberty } from './westend-liberty.js';
import { westendCambridge } from './westend-cambridge.js';
import { cambridgeFronts } from './cambridge-fronts.js';
import { cambridgeStreet } from './cambridge-street.js';
import { charlesMgh } from './charles-mgh.js';
import { sciencePark } from './science-park.js';
export const westend = [...westendLiberty, ...westendHospital, ...westendTowers, ...westendCambridge, ...cambridgeFronts, ...cambridgeStreet, ...charlesMgh, ...sciencePark];
