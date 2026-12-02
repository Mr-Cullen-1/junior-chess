import { createContext, useContext } from 'react';
import { PIECE_IMG } from './assets/pieces.js';
import { PIECE_IMG_3D } from './assets/pieces3d.js';

/** Dona to'plamlari: '2d' (tekis, kontur) va '3d' (satin fildon / abanos). Tanlov sessiya ichida (Game state), saqlanmaydi. */
export const PIECE_SETS = { '2d': PIECE_IMG, '3d': PIECE_IMG_3D };
export const DEFAULT_PIECE_STYLE = '3d';
export const PieceStyleContext = createContext(DEFAULT_PIECE_STYLE);

/** Joriy tanlangan dona rasmlari: `{ wk: url, ... }`. */
export function usePieces() {
  return PIECE_SETS[useContext(PieceStyleContext)] || PIECE_IMG_3D;
}
