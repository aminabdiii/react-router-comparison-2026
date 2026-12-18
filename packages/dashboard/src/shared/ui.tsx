import type { ReactNode } from "react";

export function Shell({
  name,
  links,
  children,
}: {
  name: string;
  links: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="shell">
      <header>
        <b>
          <span>{name}</span>
        </b>
        <nav>{links}</nav>
      </header>
      <main>{children}</main>
    </div>
  );
}

export function Failure({
  error,
  back,
}: {
  error: unknown;
  back?: ReactNode;
}) {
  return (
    <section role="alert">
      <h1>Unable to load</h1>
      <p>{error instanceof Error ? error.message : String(error)}</p>
      {back}
    </section>
  );
}
