type AdminHeaderProps = {
  pathname: string;
  userName: string;
  onLogout: () => void;
};

export default function AdminHeader({ pathname, userName, onLogout }: AdminHeaderProps) {
  return (
    <header className="admin-layout__header">
      <div className="admin-layout__pathname">{pathname}</div>

      <div className="admin-layout__header-actions">
        <span className="admin-layout__user-name">{userName}</span>

        <button type="button" className="admin-layout__logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
