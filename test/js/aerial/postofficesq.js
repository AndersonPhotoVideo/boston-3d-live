// Post Office Square as a whole place: the park and the buildings that form its walls (civic metres).
// Appended at the END of HEROES (index.js), so the hero trees of every older hero keep their place in the planting order.
import { pos_mccormack } from './pos-mccormack.js';
import { pos_langham } from './pos-langham.js';
import { pos_onepos } from './pos-onepos.js';
import { pos_telephone } from './pos-telephone.js';
import { pos_federal100 } from './pos-federal100.js';
import { pos_park } from './pos-park.js';
import { LANGHAM_OBSTACLES, MCCORMACK_OBSTACLES } from './pos-obstacles.js';
export const postofficeSquare = [...pos_mccormack.map(h => ({ ...h, ghostObstacles: MCCORMACK_OBSTACLES })), ...pos_langham.map(h => ({ ...h, ghostObstacles: LANGHAM_OBSTACLES })), ...pos_onepos, ...pos_telephone, ...pos_federal100, ...pos_park];
