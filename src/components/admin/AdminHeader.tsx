import SecondaryButton from "../button/SecondaryButton";
import { Menu } from "lucide-react";

type AdminHeaderProps = {
  pathname: string;
  userName: string;
  onLogout: () => void;
  onSidebarToggle: () => void;
};

export default function AdminHeader({
  pathname,
  userName,
  onSidebarToggle,
  onLogout,
}: AdminHeaderProps) {
  return (
    <header className="admin-layout__header">
      <div className="admin-layout__header-left">
        <button
          type="button"
          aria-label="Открыть боковое меню"
          className="admin-layout__mobile-menu-btn"
          onClick={onSidebarToggle}
        >
          <Menu size={18} />
        </button>

        <div className="admin-layout__pathname">{pathname}</div>
      </div>

      <div className="admin-layout__header-actions">
        <span className="admin-layout__user-name">{userName}</span>

        <SecondaryButton className="admin-layout__logout-btn" text="Выйти" onClick={onLogout} />
      </div>
    </header>
  );
}
