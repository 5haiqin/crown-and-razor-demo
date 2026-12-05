import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';
import { shopConfig } from '../../data/shopConfig';

// Hand-drawn, dark "map" of the junction. Pure SVG: no map SDK, no API key.
// The drawing is square (y -50…350) so it can be cropped to landscape on phones
// and to portrait on desktop without losing the pin or its label.
const ROAD = 'M-20 236 C100 214 160 180 230 156 S360 100 420 64';
const ROUTE = 'M-20 236 C100 214 160 180 230 156 C246 150 258 146 270 142 L270 130';
const PIN = { x: 270, y: 126 };

const BLOCKS: [number, number, number, number][] = [
  [14, 14, 62, 40],
  [104, 10, 70, 44],
  [196, 4, 54, 46],
  [262, 12, 74, 40],
  [346, 6, 60, 52],
  [6, 132, 60, 52],
  [98, 132, 84, 34],
  [96, 214, 60, 56],
  [178, 232, 58, 62],
  [248, 196, 70, 50],
  [322, 170, 84, 40],
  [262, 262, 56, 44],
  [330, 236, 72, 40],
  [118, 60, 70, 36],
  [242, 60, 58, 38],
  [12, -44, 62, 40],
  [100, -46, 78, 44],
  [262, -46, 60, 40],
  [336, -42, 60, 34],
  [10, 300, 70, 44],
  [116, 306, 64, 40],
  [282, 314, 64, 32],
  [352, 302, 46, 44],
];

export function StylizedMap() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const reduce = useReducedMotion();
  const { mainRoad, junction, building } = shopConfig.address.mapLabels;
  const labelWidth = building.length * 5.9 + 22;
  const labelX = Math.min(Math.max(PIN.x, labelWidth / 2 + 8), 400 - labelWidth / 2 - 8);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0f0f12]">
      <svg
        viewBox="0 -50 400 400"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          </pattern>
          <radialGradient id={`${uid}-glow`}>
            <stop offset="0" stopColor="#D4AF63" stopOpacity="0.3" />
            <stop offset="1" stopColor="#D4AF63" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-pin`} x1="0" y1="-26" x2="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F6E4AD" />
            <stop offset="0.55" stopColor="#D4AF63" />
            <stop offset="1" stopColor="#A8823A" />
          </linearGradient>
          <path id={`${uid}-road`} d={ROAD} />
        </defs>

        <rect y="-50" width="400" height="400" fill={`url(#${uid}-grid)`} />

        {/* Park */}
        <path
          d="M300 214 C326 204 372 206 404 220 L404 356 L296 356 C284 300 286 236 300 214 Z"
          fill="rgba(34,197,94,0.05)"
          stroke="rgba(34,197,94,0.1)"
        />

        {/* City blocks */}
        <g fill="#16161b" stroke="rgba(255,255,255,0.045)">
          {BLOCKS.map(([x, y, w, h]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="5" />
          ))}
        </g>

        {/* Railway */}
        <path d="M-10 58 L410 22" stroke="#202026" strokeWidth="4" />
        <path d="M-10 58 L410 22" stroke="rgba(255,255,255,0.13)" strokeWidth="9" strokeDasharray="1.5 7" />

        {/* Side roads */}
        <g stroke="#1d1d23" strokeWidth="9" strokeLinecap="round" fill="none">
          <path d="M185.5 -60 L272 360" />
          <path d="M-10 104 L410 124" />
          <path d="M52.7 -60 L97.3 360" />
          <path d="M312 -60 L362 360" />
        </g>

        {/* Main road */}
        <use href={`#${uid}-road`} stroke="rgba(255,255,255,0.07)" strokeWidth="24" fill="none" />
        <use href={`#${uid}-road`} stroke="#26262d" strokeWidth="21" fill="none" />
        <use href={`#${uid}-road`} stroke="rgba(212,175,99,0.4)" strokeWidth="1" strokeDasharray="7 9" fill="none" />
        <text
          dy="-3"
          fontFamily="'JetBrains Mono', ui-monospace, monospace"
          fontSize="7"
          letterSpacing="3.5"
          fill="rgba(245,242,235,0.5)"
        >
          <textPath href={`#${uid}-road`} startOffset="16%">
            {mainRoad}
          </textPath>
        </text>

        {/* Junction */}
        <circle cx="230" cy="156" r="14" fill="#26262d" stroke="rgba(255,255,255,0.07)" />
        <circle cx="230" cy="156" r="6" fill="#16161b" stroke="rgba(212,175,99,0.35)" />
        <text
          x="212"
          y="143"
          textAnchor="end"
          fontFamily="'JetBrains Mono', ui-monospace, monospace"
          fontSize="7"
          letterSpacing="2"
          fill="rgba(245,242,235,0.6)"
        >
          {junction}
        </text>

        {/* Route to the door */}
        <path d={ROUTE} fill="none" stroke="rgba(212,175,99,0.18)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <motion.path
          d={ROUTE}
          fill="none"
          stroke="#E7C982"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
        />

        {/* Pin */}
        <circle cx={PIN.x} cy={PIN.y - 8} r="70" fill={`url(#${uid}-glow)`} />
        <circle
          cx={PIN.x}
          cy={PIN.y}
          r="7"
          fill="rgba(212,175,99,0.45)"
          className="animate-pulse-ring origin-center [transform-box:fill-box]"
        />
        <ellipse cx={PIN.x} cy={PIN.y + 1} rx="6" ry="2" fill="rgba(0,0,0,0.6)" />
        <g transform={`translate(${PIN.x} ${PIN.y})`}>
          <path
            d="M0 0 C-2 -6 -9 -10 -9 -17 A9 9 0 1 1 9 -17 C9 -10 2 -6 0 0 Z"
            fill={`url(#${uid}-pin)`}
            stroke="rgba(11,11,13,0.6)"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="-17" r="3.4" fill="#0B0B0D" />
        </g>

        {/* Building label */}
        <g transform={`translate(${labelX} ${PIN.y - 44})`}>
          <rect
            x={-labelWidth / 2}
            y="-10"
            width={labelWidth}
            height="20"
            rx="10"
            fill="rgba(11,11,13,0.88)"
            stroke="rgba(212,175,99,0.5)"
          />
          <text
            y="2.6"
            textAnchor="middle"
            fontFamily="'JetBrains Mono', ui-monospace, monospace"
            fontSize="7.5"
            letterSpacing="1.4"
            fill="#F1DCA0"
          >
            {building}
          </text>
        </g>

        {/* Compass */}
        <g transform="translate(346 26)">
          <circle r="12" fill="rgba(11,11,13,0.7)" stroke="rgba(255,255,255,0.14)" />
          <path d="M0 -8 L3 0 L0 -2 L-3 0 Z" fill="#D4AF63" />
          <text
            y="9"
            textAnchor="middle"
            fontFamily="'JetBrains Mono', ui-monospace, monospace"
            fontSize="6"
            fill="rgba(245,242,235,0.7)"
          >
            N
          </text>
        </g>
      </svg>

      {/* Edge vignette so the map melts into the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_40%,transparent_55%,rgba(11,11,13,0.85)_100%)]"
      />
    </div>
  );
}
