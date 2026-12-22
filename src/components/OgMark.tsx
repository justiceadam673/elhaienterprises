import { MARK } from "@/lib/brand";

/** The logo symbol for share images, which cannot use the site's stylesheet. */
export function OgMark() {
  return (
    <svg viewBox={MARK.viewBox} width="64" height="64">
      {MARK.bars.map((d) => (
        <path key={d} d={d} fill="#f4f8f4" />
      ))}
      <circle {...MARK.sun} fill="#ffc233" />
    </svg>
  );
}
