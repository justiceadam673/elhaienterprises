"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { formatNaira } from "@/lib/format";
import { matchSystem, PANEL_W, sizeSystem, type CalcProduct, type Load } from "@/lib/sizing";
import { ArrowIcon } from "../icons";
import { CountUp } from "../motion/CountUp";

interface Item extends Load {
  id: string;
  name: string;
}

const ITEMS: Item[] = [
  { id: "lights", name: "Lights", watts: 10, qty: 10, day: 0, night: 6, duty: 1 },
  { id: "fans", name: "Fans", watts: 75, qty: 3, day: 6, night: 8, duty: 1 },
  { id: "tv", name: "TV and Wi-Fi", watts: 110, qty: 1, day: 5, night: 4, duty: 1 },
  { id: "fridge", name: "Fridge", watts: 150, qty: 1, day: 12, night: 12, duty: 0.45 },
  { id: "ac", name: "1HP inverter AC", watts: 900, qty: 1, day: 3, night: 6, duty: 0.7 },
  { id: "washer", name: "Washing machine", watts: 500, qty: 1, day: 1, night: 0, duty: 0.6 },
  { id: "pump", name: "Water pump", watts: 850, qty: 1, day: 1, night: 0, duty: 1 },
];

/** A cut-away house. Tapping an appliance switches it on in the drawing and resizes the system beside it. */
export function PowerPlanner({ products }: { products: CalcProduct[] }) {
  const [on, setOn] = useState<string[]>(["lights", "fans", "tv", "fridge"]);
  const size = useMemo(() => sizeSystem(ITEMS.filter((i) => on.includes(i.id))), [on]);
  const match = useMemo(() => matchSystem(products, size), [products, size]);
  const toggle = (id: string) => setOn((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const part = (id: string, children: ReactNode) => <g className={on.includes(id) ? "house-part is-on" : "house-part"}>{children}</g>;
  const empty = on.length === 0;

  return (
    <div className="planner">
      <div className="planner-house">
        <svg viewBox="0 0 640 470" role="img" aria-label={empty ? "A house with everything switched off" : `A house with ${ITEMS.filter((i) => on.includes(i.id)).map((i) => i.name.toLowerCase()).join(", ")} switched on`}>
          <circle className="house-sun" cx="96" cy="78" r="34" />
          {/* structure */}
          <path className="house-shell" d="M120 190V424H520V190" />
          <path className="house-shell" d="M92 204 320 70 548 204" />
          <path className="house-shell" d="M120 306H520M320 190V424" />
          <path className="house-ground" d="M20 424H620" />
          {/* panels on the roof */}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} className="house-panel" d={`M${126 + i * 44} ${168 - i * 25.9}l36 -21.2l9 13.6l-36 21.2z`} />
          ))}
          {/* the wiring */}
          <path className={empty ? "house-wire" : "house-wire is-live"} d="M300 74V52H566V268" />
          <path className={empty ? "house-wire" : "house-wire is-live"} d="M548 330H500V306H140" />
          <rect className="house-box" x="548" y="268" width="38" height="50" rx="5" />
          <path className="house-bolt" d="M569 277l-9 17h7l-3 15 10-19h-7z" />
          <rect className="house-box" x="548" y="330" width="38" height="80" rx="5" />
          <rect className="house-charge" x="554" y="336" width="26" height="68" rx="2" style={{ transform: `scaleY(${empty ? 0.06 : Math.min(1, 0.25 + size.batteryKwh / 14)})` }} />
          {/* appliances */}
          {part("lights", <>{[[170, 190], [470, 190], [220, 306], [420, 306]].map(([x, y]) => (
            <g key={`${x}${y}`}>
              <path className="glow" d={`M${x} ${y + 24}l-46 76h92z`} />
              <path className="line" d={`M${x} ${y}v14`} />
              <circle className="fill" cx={x} cy={y + 21} r="7" />
            </g>
          ))}</>)}
          {part("fans", <>{[[262, 190], [378, 190], [282, 306]].map(([x, y]) => (
            <g key={x}>
              <path className="line" d={`M${x} ${y}v16`} />
              <g className="spin" style={{ transformOrigin: `${x}px ${y + 19}px` }}>
                <path className="line thick" d={`M${x - 26} ${y + 19}h52`} />
              </g>
            </g>
          ))}</>)}
          {part("tv", <><rect className="line box" x="150" y="350" width="76" height="46" rx="3" /><path className="line" d="M188 396v10M170 406h36" /><rect className="fill screen" x="156" y="356" width="64" height="34" /></>)}
          {part("fridge", <><rect className="line box" x="262" y="342" width="40" height="80" rx="4" /><path className="line" d="M262 368h40M270 352v8M270 378v14" /><circle className="fill" cx="294" cy="354" r="3" /></>)}
          {part("ac", <><rect className="line box" x="410" y="218" width="84" height="26" rx="5" /><path className="line" d="M418 236h68" /><path className="air" d="M428 252q-6 10 0 20t0 20M452 252q-6 10 0 20t0 20M476 252q-6 10 0 20t0 20" /></>)}
          {part("washer", <><rect className="line box" x="346" y="362" width="52" height="60" rx="5" /><g className="spin" style={{ transformOrigin: "372px 396px" }}><circle className="line" cx="372" cy="396" r="16" /><path className="line" d="M362 396h20" /></g><circle className="fill" cx="388" cy="371" r="3" /></>)}
          {part("pump", <><path className="line" d="M60 424V300M88 424V300M60 340h28M60 380h28" /><rect className="line box" x="46" y="248" width="56" height="52" rx="6" /><rect className="water" x="51" y="262" width="46" height="33" rx="3" /></>)}
          {/* bed upstairs */}
          <path className="house-shell thin" d="M150 306v-26h74v26M150 288h74M166 280v-8h22v8" />
        </svg>
        <div className="planner-chips" role="group" aria-label="What do you want to run?">
          {ITEMS.map((i) => (
            <button key={i.id} type="button" aria-pressed={on.includes(i.id)} onClick={() => toggle(i.id)}>
              {i.name}
            </button>
          ))}
        </div>
      </div>

      <div className="planner-result" aria-live="polite">
        <dl>
          <div>
            <dt>Inverter</dt>
            <dd>
              <CountUp value={empty ? 0 : size.inverterKw} digits={1} suffix="kW" />
            </dd>
          </div>
          <div>
            <dt>Battery</dt>
            <dd>
              <CountUp value={size.batteryKwh} digits={1} suffix="kWh" />
            </dd>
          </div>
          <div>
            <dt>{PANEL_W}W panels</dt>
            <dd>
              <CountUp value={empty ? 0 : size.panels} />
            </dd>
          </div>
        </dl>
        {empty ? (
          <p className="planner-empty">Switch something on to size a system.</p>
        ) : (
          <ul>
            {match.lines.map((l) => (
              <li key={l.p.id}>
                <Link href={`/products/${l.p.slug}`}>
                  {l.qty} × {l.p.name}
                </Link>
                <span>{l.p.purchasable && l.p.priceKobo != null ? formatNaira(l.p.priceKobo * l.qty) : "On request"}</span>
              </li>
            ))}
            {match.allPriced && (
              <li className="planner-total">
                <span>Equipment estimate</span>
                <strong>
                  <CountUp value={match.total / 100} prefix="₦" />
                </strong>
              </li>
            )}
          </ul>
        )}
        <p className="planner-note">A guide only. Mounting, cabling and installation are extra, and our team checks the size before you buy.</p>
        <Link href="/tools/solar-calculator" className="button button-light button-block">
          Use my exact appliances <ArrowIcon />
        </Link>
      </div>
    </div>
  );
}
