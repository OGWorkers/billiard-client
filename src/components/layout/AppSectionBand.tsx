import type { ReactNode } from "react";
import "@/styles/layout/AppSectionBand.css";

type AppSectionBandProps = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  showPattern?: boolean;
};

export default function AppSectionBand({
  children,
  className,
  innerClassName,
  showPattern = true,
}: AppSectionBandProps) {
  return (
    <section className={["app-section-band", className].filter(Boolean).join(" ")}>
      {showPattern ? <div className="app-section-band__pattern" aria-hidden /> : null}
      <div className={["app-section-band__inner", innerClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
    </section>
  );
}
