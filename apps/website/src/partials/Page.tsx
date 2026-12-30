import type { ReactNode } from 'react';

interface PageProps {
  readonly place: string;
  readonly title: string;
  readonly lead?: ReactNode;
  readonly children?: ReactNode;
}

export const Page = ({
  place,
  title,
  lead,
  children,
}: PageProps) => {
  return (
    <main className="page" id={place}>
      <h1>{title}</h1>
      {lead !== undefined && <p className="lead">{lead}</p>}
      {children}
    </main>
  );
};
