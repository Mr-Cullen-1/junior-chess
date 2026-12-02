import { useState } from 'react';
import { createSearch } from '../ai/search.js';

export const gameCenterManifest = {
  contractVersion: 1,
  gameId: 'chess',
  version: '1.0.0',
  kind: 'mixed',
  title: { uz: 'Shaxmat', ru: 'Шахматы', en: 'Chess' },
  languages: ['uz', 'ru', 'en'],
  ageRange: { min: 7 },
  orientation: 'any',
  devices: { mobile: true, desktop: true },
  modeIds: ['pvp', 'easy', 'normal', 'hard'],
  levelIds: [],
  requiredCapabilities: [],
  dependencies: [],
  scoreVersion: 1,
  metrics: { moves: { min: 0, integer: true } },
  bestResult: null
};

export default function Game({ lang }) {
  const [n] = useState(typeof createSearch);
  return <div className="chess-app">Chess scaffold ({lang}, {n})</div>;
}
