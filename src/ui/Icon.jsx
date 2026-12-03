import { ICONS } from './assets/icons.js';

/** Inline SVG ikon (64x64, `currentColor`). Nomlar: src/ui/assets/icons.js */
export default function Icon({ name, size = 22, className = '' }) {
  const body = name === 'gear'
    ? '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M26 7h12l2 8 7 4 8-2 6 10-6 6v8l-8 2-5 7-1 8H29l-3-8-7-4-8 2-6-10 6-6v-8l8-2 5-7z" transform="translate(0 -2) scale(.95)"/><circle cx="32" cy="32" r="9"/></g>'
    : ICONS[name];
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
