import { useId } from 'react';
import logo from './assets/logo.png';
import { BRAND_MASK } from './assets/brand-mask.js';

/** Original orange/navy logo; clip only its white background, never recolor the brand. */
export default function Brand() {
  const id = `junior-${useId().replace(/:/g, '')}`;
  return <span className="ch-brand" role="img" aria-label="Junior">
    <svg viewBox="0 0 202 60" aria-hidden="true" focusable="false">
      <defs><clipPath id={id}><path d={BRAND_MASK}/></clipPath></defs>
      <image href={logo} width="202" height="60" clipPath={`url(#${id})`} />
    </svg>
  </span>;
}
