import type { PropsWithChildren } from "react";

type SectionCardProps = PropsWithChildren<{
  title: string;
  description: string;
}>;

export function SectionCard({ title, description, children }: SectionCardProps) {
  return (
    <section className="section-card">
      <header className="section-header">
        <p className="eyebrow">Scaffold</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>
      <div className="section-body">{children}</div>
    </section>
  );
}
