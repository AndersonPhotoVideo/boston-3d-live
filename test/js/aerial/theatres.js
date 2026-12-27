import { paramount } from './theatres-paramount.js';
import { opera } from './theatres-opera.js';
import { modern } from './theatres-modern.js';

// Washington Street Theatre District, Avery St to West St. Volumes (footprints and roof heights) come from the City of
// Boston BPDA 3D Smart Model, tile BOS_H_4, through _tools/theatre_massing.py (js/aerial/theatres-data.js). The street
// fronts are drawn by hand from Wikimedia Commons photographs, one file per theatre; theatres-parts.js holds what they share.
export const theatres = [paramount, opera, modern];
