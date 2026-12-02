import { MASCOT } from './assets/mascot.js';

/**
 * Junior roboti (bitta personaj, 7 poza: wave, idle, think, point, explain, success, retry — DESIGN.md §9.1).
 * Poza almashganda 180 ms crossfade (CSS; prefers-reduced-motion da — oniy). Bezak rasm: alt bo'sh.
 */
export default function Mascot({ pose, className = '' }) {
  return <img key={pose} className={`ch-mascot ${className}`} data-pose={pose} src={MASCOT[pose] || MASCOT.idle} alt="" draggable={false} />;
}
