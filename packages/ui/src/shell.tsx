import { type JSX, type ReactNode } from "react";

/** Main landmark and page container shared by public screens. */
export function Page({ children }: { children: ReactNode }): JSX.Element {
  return (
    <main id="main" className="pl-page">
      {children}
    </main>
  );
}
