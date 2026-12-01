import type { ReactNode } from 'react';

export function ResourceLink({ href, children }: { href: string | null; children: ReactNode }) {
  if (!href) return null;
  return <a className="resource-link" href={href} target="_blank" rel="noreferrer">{children}</a>;
}
