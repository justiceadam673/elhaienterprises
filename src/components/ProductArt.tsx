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
}

function Inverter() {
  return (
    <g>
      <rect x="118" y="46" width="164" height="210" rx="20" fill="#fbfcf7" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="118" y="46" width="164" height="38" rx="20" fill="#e8eee3" />
      <rect x="118" y="70" width="164" height="14" fill="#e8eee3" />
      <rect x="146" y="106" width="108" height="56" rx="8" fill="#173c2c" />
      <path d="M158 140h18l6-12 8 22 7-14h18" stroke="#d3ef76" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="160" cy="186" r="5" fill="#d3ef76" />
      <circle cx="178" cy="186" r="5" fill="#9fb7a3" />
      <circle cx="196" cy="186" r="5" fill="#9fb7a3" />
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
      <rect x="104" y="58" width="192" height="200" rx="18" fill="#fbfcf7" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="124" y="80" width="152" height="40" rx="8" fill="#173c2c" />
      <rect x="134" y="92" width="22" height="16" rx="3" fill="#d3ef76" />
      <rect x="160" y="92" width="22" height="16" rx="3" fill="#d3ef76" />
      <rect x="186" y="92" width="22" height="16" rx="3" fill="#d3ef76" />
      <rect x="212" y="92" width="22" height="16" rx="3" fill="#d3ef76" opacity=".5" />
      <rect x="238" y="92" width="22" height="16" rx="3" fill="#2e694d" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="124" y={140 + i * 26} width="152" height="14" rx="7" fill="#e8eee3" />
      ))}
      <rect x="116" y="258" width="26" height="10" rx="4" fill="#9fb7a3" />
      <rect x="258" y="258" width="26" height="10" rx="4" fill="#9fb7a3" />
    </g>
  );
}

function Panel() {
  return (
    <g>
      <path d="M86 230 140 70h176l-50 160Z" fill="#1d4a37" stroke="#cfd8cb" strokeWidth="3" strokeLinejoin="round" />
      {[1, 2, 3, 4, 5].map((i) => (
        <path key={`v${i}`} d={`M${86 + i * 30} 230 ${140 + i * 29.3} 70`} stroke="#3f7a5d" strokeWidth="2" />
      ))}
      {[1, 2, 3].map((i) => (
        <path key={`h${i}`} d={`M${86 + i * 13.5} ${230 - i * 40} H${266 + i * 12.5}`} stroke="#3f7a5d" strokeWidth="2" />
      ))}
      <path d="M150 80h60l-8 22h-60Z" fill="#d3ef76" opacity=".18" />
      <path d="M176 230v30m86-30v30" stroke="#9fb7a3" strokeWidth="6" strokeLinecap="round" />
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
      <rect x="96" y="40" width="208" height="230" rx="10" fill="#fbfcf7" stroke="#cfd8cb" strokeWidth="2" />
      <path d="M200 40v230" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="116" y="62" width="66" height="34" rx="6" fill="#173c2c" />
      <path d="M124 82h14l5-8 6 14 5-10h20" stroke="#d3ef76" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="218" y={62 + i * 30} width="66" height="18" rx="4" fill="#e8eee3" />
      ))}
      <rect x="116" y="112" width="66" height="8" rx="4" fill="#e3e8de" />
      <rect x="116" y="128" width="46" height="8" rx="4" fill="#e3e8de" />
      <circle cx="188" cy="160" r="5" fill="#9fb7a3" />
      <circle cx="212" cy="160" r="5" fill="#9fb7a3" />
      <rect x="108" y="270" width="184" height="10" rx="3" fill="#9fb7a3" />
    </g>
  );
}

function Accessory() {
  return (
    <g>
      <rect x="110" y="70" width="180" height="170" rx="16" fill="#fbfcf7" stroke="#cfd8cb" strokeWidth="2" />
      <rect x="130" y="100" width="140" height="70" rx="8" fill="#e8eee3" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={142 + i * 32} y="110" width="22" height="50" rx="4" fill="#fff" stroke="#cfd8cb" />
          <rect x={147 + i * 32} y={i % 2 ? 122 : 136} width="12" height="14" rx="2" fill={i === 0 ? "#d3ef76" : "#2e694d"} />
        </g>
      ))}
      <rect x="130" y="186" width="80" height="10" rx="5" fill="#e3e8de" />
      <rect x="130" y="204" width="54" height="10" rx="5" fill="#e3e8de" />
      <circle cx="252" cy="205" r="16" fill="#173c2c" />
      <path d="M252 195v10l6 5" stroke="#d3ef76" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  );
}

export function ProductArt({ category, label, sublabel, className, title, kind = "" }: Props) {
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
        <radialGradient id={`g-${category}`} cx="70%" cy="20%" r="90%">
          <stop offset="0" stopColor="#f3f7dd" />
          <stop offset=".55" stopColor="#eef1e8" />
          <stop offset="1" stopColor="#e2e8dd" />
        </radialGradient>
      </defs>
      <rect width="400" height="320" fill={`url(#g-${category})`} />
      <circle cx="330" cy="54" r="26" fill="#d3ef76" opacity=".55" />
      <ellipse cx="200" cy="282" rx="140" ry="12" fill="#173c2c" opacity=".08" />
      {art}
      {label && (
        <g>
          <rect x="18" y="18" rx="14" height="28" width={Math.max(54, label.length * 9.5 + 22)} fill="#173c2c" />
          <text x="29" y="37" fill="#d3ef76" fontSize="15" fontWeight="800" fontFamily="var(--font-display), sans-serif">
            {label}
          </text>
        </g>
      )}
      {sublabel && (
        <text x="20" y="66" fill="#2e694d" fontSize="13" fontWeight="700" fontFamily="var(--font-body), sans-serif">
          {sublabel}
        </text>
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
