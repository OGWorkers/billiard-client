import "@/styles/profile/ProfileMetaList.css";
import type { ReactNode } from "react";

type MetaItem = {
  label: string;
  value: ReactNode;
};

type ProfileMetaListProps = {
  items: MetaItem[];
  className?: string;
};

export default function ProfileMetaList({ items, className }: ProfileMetaListProps) {
  return (
    <dl className={`app-profile-meta ${className ?? ""}`.trim()}>
      {items.map((item) => (
        <div key={item.label} className="app-profile-meta__row">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
