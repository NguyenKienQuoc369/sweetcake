import React from 'react';

/**
 * White Daisy with Warm Butter-Yellow Center — Official secondary motif of SWEET
 * Matches the real sugar daisy in SWEET's Macaron & Cannelé photos (8 soft white petals + yellow center).
 */
export function DaisyIcon({
  size = 22,
  className = '',
  petalColor = '#FFFFFF',
  strokeColor = '#171717',
  centerColor = '#F2D66D',
}: {
  size?: number;
  className?: string;
  petalColor?: string;
  strokeColor?: string;
  centerColor?: string;
}) {
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {angles.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 24 24)`}>
          <ellipse
            cx="24"
            cy="10.5"
            rx="4.8"
            ry="8.8"
            fill={petalColor}
            stroke={strokeColor}
            strokeWidth="1.6"
          />
        </g>
      ))}
      <circle
        cx="24"
        cy="24"
        r="6.2"
        fill={centerColor}
        stroke={strokeColor}
        strokeWidth="1.6"
      />
    </svg>
  );
}

/**
 * Official SWEET Logo System
 * - Wordmark SWEET is primary identifier (never replaced by cupcake/macaron icon)
 * - White daisy with yellow center is secondary motif
 * - SINCE 2026 is supplementary mark
 */
export function SweetLogo({
  variant = 'horizontal',
  showSince = true,
}: {
  variant?: 'horizontal' | 'stacked';
  showSince?: boolean;
}) {
  if (variant === 'stacked') {
    return (
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          lineHeight: 1,
        }}
      >
        <DaisyIcon size={26} className="sweet-daisy-mark" />
        <span
          className="font-display"
          style={{
            fontSize: '1.85rem',
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: 'var(--color-ink)',
          }}
        >
          SWEET
        </span>
        {showSince && (
          <span
            style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: 'var(--color-chocolate)',
            }}
          >
            SINCE 2026
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '9px',
        lineHeight: 1,
      }}
    >
      <DaisyIcon size={24} className="sweet-daisy-mark" />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span
          className="font-display"
          style={{
            fontSize: '1.55rem',
            fontWeight: 700,
            letterSpacing: '0.02em',
            color: 'var(--color-ink)',
          }}
        >
          SWEET
        </span>
        {showSince && (
          <span
            style={{
              fontSize: '0.58rem',
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: 'var(--color-chocolate)',
              marginTop: '1px',
            }}
          >
            SINCE 2026
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Editorial Section Divider with restrained Daisy Motif
 */
export function DaisyDivider({ label }: { label?: string }) {
  return (
    <div
      className="daisy-divider-wrap"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        marginBlock: '12px',
        color: 'var(--color-ink-muted)',
      }}
      role="separator"
    >
      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
        <DaisyIcon size={18} />
        {label && (
          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--color-chocolate)',
            }}
          >
            {label}
          </span>
        )}
      </div>
      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--color-border)' }} />
    </div>
  );
}

/**
 * Subtle Bento-inspired hand-drawn doodle (ONLY used in emotional areas: Hero, Story, Order Confirmation)
 */
export function BentoHeartDoodle({
  size = 28,
  color = '#684638',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18.2 29.4C14.8 26.8 6.5 20.6 6.8 13.4C7 9.5 10.1 7.2 13.4 7.6C15.6 7.9 17.2 9.4 18.1 11.2C19.1 9.2 21.1 7.6 23.6 7.6C27.1 7.6 29.8 10.2 29.5 14.1C29.1 20.8 21.4 26.9 18.2 29.4Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleDoodle({
  size = 22,
  color = '#684638',
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M14 3.5C14.5 9.6 18.4 13.5 24.5 14C18.4 14.5 14.5 18.4 14 24.5C13.5 18.4 9.6 14.5 3.5 14C9.6 13.5 13.5 9.6 14 3.5Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Handcrafted Scalloped Patisserie "Best Seller" Wax/Sticker Seal
 * Designed like a real French bakery packaging stamp (never a generic AI pill badge).
 */
export function BestSellerSeal({
  size = 62,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  // Generate a smooth 14-scallop rosette path around center (44, 44)
  const cx = 44;
  const cy = 44;
  const lobes = 14;
  const rOuter = 40.5;
  const rInner = 36.2;
  const points: string[] = [];
  const totalSteps = lobes * 2;

  for (let i = 0; i < totalSteps; i++) {
    const angle = (i * Math.PI) / lobes;
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = (cx + r * Math.cos(angle)).toFixed(2);
    const y = (cy + r * Math.sin(angle)).toFixed(2);
    points.push(`${x},${y}`);
  }

  // Build smooth quadratic curves through midpoints for soft pastry-cutter scallops
  const coords = points.map((p) => p.split(',').map(Number));
  let d = '';
  for (let i = 0; i < coords.length; i++) {
    const curr = coords[i];
    const next = coords[(i + 1) % coords.length];
    const midX = ((curr[0] + next[0]) / 2).toFixed(2);
    const midY = ((curr[1] + next[1]) / 2).toFixed(2);
    if (i === 0) {
      const prev = coords[coords.length - 1];
      const startX = ((prev[0] + curr[0]) / 2).toFixed(2);
      const startY = ((prev[1] + curr[1]) / 2).toFixed(2);
      d += `M ${startX} ${startY} `;
    }
    d += `Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${midX} ${midY} `;
  }
  d += 'Z';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`bestseller-seal ${className}`}
      aria-label="Best Seller"
    >
      {/* Soft contact shadow */}
      <circle cx="45.5" cy="46.5" r="38" fill="rgba(23, 23, 23, 0.16)" />
      {/* Scalloped Butter Seal */}
      <path d={d} fill="#F2D66D" stroke="#171717" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Inner Stitched Patisserie Ring */}
      <circle
        cx="44"
        cy="44"
        r="31.5"
        stroke="#171717"
        strokeWidth="1"
        strokeDasharray="2.4 2.4"
        opacity="0.7"
      />
      {/* Tiny 4-point star at top */}
      <path
        d="M44 17.5L45.1 20.4L48 21.5L45.1 22.6L44 25.5L42.9 22.6L40 21.5L42.9 20.4L44 17.5Z"
        fill="#171717"
      />
      {/* Editorial Serif Italic Typography */}
      <text
        x="44"
        y="43"
        textAnchor="middle"
        fill="#171717"
        style={{
          fontFamily: 'var(--font-display), Georgia, serif',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: '13.5px',
          letterSpacing: '-0.01em',
        }}
      >
        Best
      </text>
      <text
        x="44"
        y="57.5"
        textAnchor="middle"
        fill="#171717"
        style={{
          fontFamily: 'var(--font-display), Georgia, serif',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: '13.5px',
          letterSpacing: '-0.01em',
        }}
      >
        Seller
      </text>
    </svg>
  );
}

/**
 * Tactile multi-layered Macaron SVG (top domed shell, ruffled pied/feet, ganache filling, bottom shell)
 * Used in Macaron Box & Macaron Mini Customizers so macarons have distinct pastry depth — never plain circles.
 */
export function RealisticMacaronSvg({
  shellColor,
  shellHighlight,
  shellShadow,
  fillingColor,
  size = 68,
  view = 'angled',
}: {
  shellColor: string;
  shellHighlight: string;
  shellShadow: string;
  fillingColor: string;
  size?: number;
  view?: 'angled' | 'top-angled';
}) {
  if (view === 'top-angled') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Soft contact shadow inside compartment */}
        <ellipse cx="40" cy="64" rx="28" ry="8" fill="rgba(23,23,23,0.14)" />
        {/* Bottom shell */}
        <path
          d="M13 48C13 56.5 25 62 40 62C55 62 67 56.5 67 48C67 44 55 41 40 41C25 41 13 44 13 48Z"
          fill={shellShadow}
          stroke="#171717"
          strokeWidth="1.4"
        />
        {/* Ganache / Cream Filling */}
        <path
          d="M14 43.5C14 49.5 25.5 53.5 40 53.5C54.5 53.5 66 49.5 66 43.5C66 39.5 54.5 37 40 37C25.5 37 14 39.5 14 43.5Z"
          fill={fillingColor}
          stroke="#171717"
          strokeWidth="1.3"
        />
        {/* Ruffled Pied (Macaron Feet) */}
        <path
          d="M12.5 38.5C14.5 41 17 39.5 19.5 41.5C22 43 24.5 41 27.5 42.5C30.5 44 33.5 42 36.5 43.2C39.5 44.2 42.5 42.2 45.5 43.2C48.5 44.2 51.5 42 54.5 43C57.5 44 60 41.5 62.5 42C65 42.5 67 40 67.5 38.5"
          fill={shellColor}
          stroke="#171717"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Domed Top Almond Meringue Shell */}
        <ellipse
          cx="40"
          cy="32"
          rx="27.5"
          ry="16.5"
          fill={shellColor}
          stroke="#171717"
          strokeWidth="1.5"
        />
        {/* Specular Pastry Sheen */}
        <ellipse
          cx="33"
          cy="25.5"
          rx="13"
          ry="5.5"
          transform="rotate(-10 33 25.5)"
          fill={shellHighlight}
          opacity="0.82"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={Math.round(size * 0.76)}
      viewBox="0 0 84 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="42" cy="56" rx="31" ry="5.5" fill="rgba(23,23,23,0.12)" />
      {/* Bottom shell */}
      <path
        d="M12 40C12 48.5 25.4 53 42 53C58.6 53 72 48.5 72 40H12Z"
        fill={shellShadow}
        stroke="#171717"
        strokeWidth="1.5"
      />
      {/* Bottom pied */}
      <path
        d="M11.5 39.5C14 41.5 17.5 39.5 20 41.2C23 42.5 26 40.5 29.5 41.8C33 43 36.5 41 40 42C43.5 43 47 41 50.5 42C54 43 57.5 40.8 61 41.8C64.5 42.6 68 40.5 72.5 39.5"
        stroke="#171717"
        strokeWidth="1.3"
        fill={shellColor}
      />
      {/* Rich Filling */}
      <rect
        x="13"
        y="31.5"
        width="58"
        height="8.5"
        rx="4.2"
        fill={fillingColor}
        stroke="#171717"
        strokeWidth="1.4"
      />
      {/* Top shell dome */}
      <path
        d="M12 28C12 15.5 25.4 9 42 9C58.6 9 72 15.5 72 28H12Z"
        fill={shellColor}
        stroke="#171717"
        strokeWidth="1.5"
      />
      {/* Top pied ruffle */}
      <path
        d="M11 28.5C11 31.5 14.5 32.5 17 31C19.5 32.8 23.5 32.5 26 31.2C29 33 33 32.8 36 31.3C39 33 43.5 33 46.5 31.3C49.5 33 54 32.8 57 31.2C60 32.8 64 32.5 66.5 31C69.5 32.5 73 31.5 73 28.5H11Z"
        fill={shellColor}
        stroke="#171717"
        strokeWidth="1.4"
      />
      {/* Highlight */}
      <path
        d="M24 18C29 14.2 38 13.2 47 14.5"
        stroke={shellHighlight}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
