import "@/styles/cards/InfoCard.css";
import type { ReactNode } from "react";

type InfoCardProps = {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function InfoCard({ title, subtitle, children, className }: InfoCardProps) {
  return (
    <article className={`app-info-card ${className ?? ""}`.trim()}>
      {title ? (
        <h3 className="app-info-card__title">
          {title}
          {subtitle ? <span className="app-info-card__subtitle">{subtitle}</span> : null}
        </h3>
      ) : null}
      {children}
    </article>
  );
}
