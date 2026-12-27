import * as pru from './pru.js';
import * as copley from './copley.js';
import { FROM_MALL } from './viewboston.js';

export const reach = 135;
export const view = (x, y, z) => !!(pru.view?.(x, y, z) || copley.view?.(x, y, z));
export const hide = [...(pru.hide || []), ...(copley.hide || [])];
export function build(k) { pru.build(k); copley.build(k); const [x, y, z, yaw] = pru.VIEW_LOBBY; k.lift('view', FROM_MALL, x, y, z, yaw, 'Lift to View Boston, the top of the Prudential', { place: 'viewboston' }); }
export const shots = [...pru.shots, ...copley.shots];
