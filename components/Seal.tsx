/**
 * The notarial seal — the site's signature mark.
 *
 * Drawn from the real article: a gold foil rosette with a sunburst edge, an
 * embossed inner disc, and two wide red satin ribbons running out from behind
 * it. That object is what this practice produces, so it is the one place the
 * page is allowed to be bold, and it is also why `--seal` red exists nowhere
 * else in the stylesheet.
 *
 * The state emblem struck into a real notarial seal is deliberately NOT
 * reproduced: on a private practice's website it would imply an official
 * government endorsement. The centre carries a quill instead.
 */

interface SealProps {
  /** Kept for call-site clarity; the seal is red on every surface. */
  tone?: 'onDark' | 'onLight';
  className?: string;
}

const CX = 40;
const CY = 44;
const POINTS = 30;
const R_OUTER = 36;
const R_INNER = 30;

/** Sunburst edge: alternating outer/inner vertices around the disc. */
function burstPath(): string {
  const step = Math.PI / POINTS;
  const coords: string[] = [];
  for (let i = 0; i < POINTS * 2; i += 1) {
    const r = i % 2 === 0 ? R_OUTER : R_INNER;
    const a = i * step - Math.PI / 2;
    coords.push(`${(CX + r * Math.cos(a)).toFixed(2)},${(CY + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${coords.join('L')}Z`;
}

export function Seal({ className }: SealProps) {
  // Wax red on both light and dark surfaces, so the mark is the same object
  // wherever it appears rather than a colour that shifts with the background.
  const body = 'var(--seal)';
  const emboss = 'var(--seal-deep)';

  return (
    <svg viewBox="0 0 80 124" className={className} aria-hidden="true" focusable="false">
      {/* Two satin ribbons, running out from behind the rosette with the
          swallowtail ends the real thing has. */}
      <g fill={body}>
        <path d="M32 58 18 116l10-7 9 7 3-58Z" />
        <path d="M48 58 62 116l-10-7-9 7-3-58Z" opacity="0.82" />
      </g>

      {/* Rosette */}
      <path d={burstPath()} fill={body} />
      <circle cx={CX} cy={CY} r="25" fill="none" stroke={emboss} strokeWidth="1.1" opacity="0.7" />
      <circle cx={CX} cy={CY} r="21" fill="none" stroke={emboss} strokeWidth="0.8" opacity="0.5" />

      {/* Embossed quill at the centre — the act of signing. */}
      <g fill={emboss} opacity="0.95">
        <path d="M47 31c-6.4 4.7-10.9 11.6-12.7 19.5 2.8-1.3 5.3-3.1 7.3-5.4 4.9-5.6 6.8-11.8 5.4-14.1Z" />
        <path d="M33.9 51.7 30.5 58l6.4-2.6Z" />
      </g>
      <path d={`M${CX} 57h-9.5`} stroke={emboss} strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}
