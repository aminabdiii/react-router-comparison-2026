import type { ReactNode } from "react";

export function Shell({
  name,
  links,
  children,
  pending,
}: {
  name: string;
  links: ReactNode;
  children: ReactNode;
  pending: boolean;
}) {
  return (
    <div className="shell">
      <header>
        <b>
          <span>{name}</span>
        </b>
        <nav>{links}</nav>
      </header>
      {pending && (
        <div
          className="progress"
          role="status"
        >
          Loading…
        </div>
      )}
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
