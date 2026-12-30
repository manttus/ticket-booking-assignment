import type { ReactNode } from "react";

export default function PaddedContainer({ children }: { children: ReactNode }) {
  return <div className="p-10 flex flex-col gap-6">{children}</div>;
}
