import { osbornReactor } from './osborn-reactor.js';
import { osbornMill } from './osborn-mill.js';
import { osbornNovartis } from './osborn-novartis.js';
import { osbornSheds } from './osborn-sheds.js';
import { osbornStreet } from './osborn-street.js';

export const osbornCorner = [...osbornReactor, ...osbornMill, ...osbornNovartis, ...osbornSheds, ...osbornStreet];
