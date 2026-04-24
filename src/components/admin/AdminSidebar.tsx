import Link from "next/link";

type AdminNavItem = {
  label: string;
  href: string;
  roles: string[];
};

type AdminSidebarProps = {
  pathname: string;
  userRole: string;
  navItems: AdminNavItem[];
};

export default function AdminSidebar({ pathname, userRole, navItems }: AdminSidebarProps) {
  return (
    <aside className="admin-layout__sidebar">
      <div className="admin-layout__sidebar-title">Админ панель</div>

      <nav className="admin-layout__nav">
        {navItems
          .filter((item) => item.roles.includes(userRole))
          .map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-layout__nav-link${isActive ? " admin-layout__nav-link--active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
      </nav>
    </aside>
  );
}
