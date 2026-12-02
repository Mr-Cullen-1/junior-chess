import { ICONS } from './assets/icons.js';

/** Inline SVG ikon (64x64, `currentColor`). Nomlar: src/ui/assets/icons.js */
export default function Icon({ name, size = 22, className = '' }) {
  const body = ICONS[name];
  if (!body) return null;
  return (
    <svg
      className={`ch-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
