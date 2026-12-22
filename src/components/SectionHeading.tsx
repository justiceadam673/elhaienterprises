import type { ReactNode } from "react";
import { RiseText } from "./motion/RiseText";

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="section-heading">
      <RiseText text={title} />
      {children && <p>{children}</p>}
    </div>
  );
}
