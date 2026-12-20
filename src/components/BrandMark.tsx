import Link from "next/link";

export function BrandMark({ name = "Elhai Energy", href = "/" }: { name?: string; href?: string }) {
  const [first, ...rest] = name.toUpperCase().split(" ");
  return (
    <Link className="brand" href={href} aria-label={`${name} home`}>
      <span className="brand-symbol" aria-hidden="true">
        <span />
      </span>
      <span className="brand-word">
        {first}
        {rest.length > 0 && <span>{rest.join(" ")}</span>}
      </span>
    </Link>
  );
}
