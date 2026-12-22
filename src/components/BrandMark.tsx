import Link from "next/link";
import { BRAND, MARK } from "@/lib/brand";

/** The logo symbol on its own. The bars slide in like charging cells, then the sun comes up. */
export function LogoSymbol({ size = 34 }: { size?: number }) {
  return (
    <svg className="logo-symbol" viewBox={MARK.viewBox} width={size} height={size} aria-hidden="true">
      {MARK.bars.map((d) => (
        <path key={d} d={d} fill="currentColor" />
      ))}
      <circle {...MARK.sun} />
    </svg>
  );
}

export function BrandMark({ name = BRAND, href = "/" }: { name?: string; href?: string }) {
  const [first, ...rest] = name.toUpperCase().split(" ");
  return (
    <Link className="brand" href={href} aria-label={`${name} home`}>
      <LogoSymbol />
      <span className="brand-word">
        {first}
        {rest.length > 0 && <span>{rest.join(" ")}</span>}
      </span>
    </Link>
  );
}
