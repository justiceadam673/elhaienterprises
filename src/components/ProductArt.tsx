/**
 * Clean, on-brand product illustrations used whenever a product has no
 * photo yet. Each category gets its own drawing, labelled with the product's
 * key rating so cards stay informative and consistent.
 */
interface Props {
  category: string;
  label?: string;
  sublabel?: string;
  className?: string;
  title?: string;
  kind?: string;
  /** Just the product, for dark sections that supply their own background and labels. */
  bare?: boolean;
}

function Inverter() {
  return (
    <g>
      <rect x="118" y="46" width="164" height="210" rx="20" fill="url(#art-metal)" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="118" y="46" width="164" height="38" rx="20" fill="#e8eee3" />
      <rect x="118" y="70" width="164" height="14" fill="#e8eee3" />
      <rect x="146" y="106" width="108" height="56" rx="8" fill="#0c3b2a" />
      <path d="M158 140h18l6-12 8 22 7-14h18" stroke="#ffc233" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="160" cy="186" r="5" fill="#ffc233" />
      <circle cx="178" cy="186" r="5" fill="#8aa598" />
      <circle cx="196" cy="186" r="5" fill="#8aa598" />
      <rect x="146" y="210" width="108" height="8" rx="4" fill="#e3e8de" />
      <rect x="146" y="226" width="70" height="8" rx="4" fill="#e3e8de" />
      <rect x="148" y="256" width="16" height="16" rx="3" fill="#cfd8cb" />
      <rect x="236" y="256" width="16" height="16" rx="3" fill="#cfd8cb" />
    </g>
  );
}

function Battery() {
  return (
    <g>
      <rect x="104" y="58" width="192" height="200" rx="18" fill="url(#art-metal)" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="124" y="80" width="152" height="40" rx="8" fill="#0c3b2a" />
      <rect x="134" y="92" width="22" height="16" rx="3" fill="#ffc233" />
      <rect x="160" y="92" width="22" height="16" rx="3" fill="#ffc233" />
      <rect x="186" y="92" width="22" height="16" rx="3" fill="#ffc233" />
      <rect x="212" y="92" width="22" height="16" rx="3" fill="#ffc233" opacity=".5" />
      <rect x="238" y="92" width="22" height="16" rx="3" fill="#1b6b4a" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="124" y={140 + i * 26} width="152" height="14" rx="7" fill="#e8eee3" />
      ))}
      <rect x="116" y="258" width="26" height="10" rx="4" fill="#8aa598" />
      <rect x="258" y="258" width="26" height="10" rx="4" fill="#8aa598" />
    </g>
  );
}

function Panel() {
  return (
    <g>
      <path d="M86 230 140 70h176l-50 160Z" fill="url(#art-glass)" stroke="#cfd8cb" strokeWidth="3" strokeLinejoin="round" />
      {[1, 2, 3, 4, 5].map((i) => (
        <path key={`v${i}`} d={`M${86 + i * 30} 230 ${140 + i * 29.3} 70`} stroke="#5a9aa8" strokeWidth="2" />
      ))}
      {[1, 2, 3].map((i) => (
        <path key={`h${i}`} d={`M${86 + i * 13.5} ${230 - i * 40} H${266 + i * 12.5}`} stroke="#5a9aa8" strokeWidth="2" />
      ))}
      <path d="M150 80h60l-34 100h-60Z" fill="#fff" opacity=".10" />
      <path d="M176 230v30m86-30v30" stroke="#8aa598" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

function Kit() {
  return (
    <g transform="translate(0 6)">
      <g transform="translate(-40 40) scale(.8)">
        <Panel />
      </g>
      <g transform="translate(120 70) scale(.62)">
        <Inverter />
      </g>
      <g transform="translate(190 92) scale(.55)">
        <Battery />
      </g>
    </g>
  );
}

function Cabinet() {
  return (
    <g>
      <rect x="96" y="40" width="208" height="230" rx="10" fill="url(#art-metal)" stroke="#cfd8cb" strokeWidth="2" />
      <path d="M200 40v230" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="116" y="62" width="66" height="34" rx="6" fill="#0c3b2a" />
      <path d="M124 82h14l5-8 6 14 5-10h20" stroke="#ffc233" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="218" y={62 + i * 30} width="66" height="18" rx="4" fill="#e8eee3" />
      ))}
      <rect x="116" y="112" width="66" height="8" rx="4" fill="#e3e8de" />
      <rect x="116" y="128" width="46" height="8" rx="4" fill="#e3e8de" />
      <circle cx="188" cy="160" r="5" fill="#8aa598" />
      <circle cx="212" cy="160" r="5" fill="#8aa598" />
      <rect x="108" y="270" width="184" height="10" rx="3" fill="#8aa598" />
    </g>
  );
}

function Accessory() {
  return (
    <g>
      <rect x="110" y="70" width="180" height="170" rx="16" fill="url(#art-metal)" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="130" y="100" width="140" height="70" rx="8" fill="#e8eee3" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={142 + i * 32} y="110" width="22" height="50" rx="4" fill="#fff" stroke="#cfd8cb" />
          <rect x={147 + i * 32} y={i % 2 ? 122 : 136} width="12" height="14" rx="2" fill={i === 0 ? "#ffc233" : "#1b6b4a"} />
        </g>
      ))}
      <rect x="130" y="186" width="80" height="10" rx="5" fill="#e3e8de" />
      <rect x="130" y="204" width="54" height="10" rx="5" fill="#e3e8de" />
      <circle cx="252" cy="205" r="16" fill="#0c3b2a" />
      <path d="M252 195v10l6 5" stroke="#ffc233" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  );
}

export function ProductArt({ category, label, sublabel, className, title, kind = "", bare }: Props) {
  const art =
    category === "inverters" ? (
      <Inverter />
    ) : category === "lithium-batteries" ? (
      <Battery />
    ) : category === "solar-panels" ? (
      <Panel />
    ) : category === "energy-storage-systems" ? (
      /cabinet|c&i/i.test(kind) ? <Cabinet /> : <Kit />
    ) : (
      <Accessory />
    );
  return (
    <svg
      viewBox="0 0 400 320"
      className={className}
      role="img"
      aria-label={title ?? `${label ?? ""} ${sublabel ?? ""} product illustration`.trim()}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="art-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#f0f4f1" />
          <stop offset="1" stopColor="#ccd8d0" />
        </linearGradient>
        <linearGradient id="art-glass" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0a2a3c" />
          <stop offset="1" stopColor="#1f5a72" />
        </linearGradient>
        <linearGradient id="art-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eaf0ec" />
          <stop offset="1" stopColor="#d3ded7" />
        </linearGradient>
      </defs>
      {!bare && (
        <>
          <rect width="400" height="320" fill="url(#art-wall)" />
          <circle className="art-sun" cx="262" cy="128" r="92" fill="#ffc233" />
        </>
      )}
      <ellipse cx="200" cy="282" rx="140" ry="12" fill="#06120d" opacity={bare ? 0.45 : 0.14} />
      <g className="art-body">{art}</g>
      {!bare && label && (
        <g>
          <rect x="18" y="18" rx="4" height="36" width={label.length * 12.5 + 28} fill="#0c3b2a" />
          <text x="32" y="42.5" fill="#ffc233" fontSize="20" fontWeight="700" fontFamily="var(--font-display), sans-serif">
            {label}
          </text>
        </g>
      )}
    </svg>
  );
}

export function productArtLabels(p: { categorySlug: string; powerKw: number | null; capacityKwh: number | null; voltage: string; phase: string; productType: string }) {
  const kw = p.powerKw != null ? (p.powerKw < 1 ? `${Math.round(p.powerKw * 1000)}W` : `${+p.powerKw.toFixed(2)}kW`) : "";
  const kwh = p.capacityKwh != null ? `${+p.capacityKwh.toFixed(2)}kWh` : "";
  let label = "";
  if (p.categorySlug === "lithium-batteries") label = kwh;
  else if (p.categorySlug === "energy-storage-systems") label = [kw, kwh].filter(Boolean).join(" / ");
  else label = kw || p.productType;
  const sub = [p.voltage, p.phase && p.phase !== "Single-phase" ? p.phase : "", p.productType].filter(Boolean).join(" · ");
  return { label, sublabel: sub };
}
