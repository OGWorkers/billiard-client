"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Trophy, Building2, Users, FileText } from "lucide-react";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import "@/styles/admin/AdminLayout.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  // тут потом подключишь реальную авторизацию
  const user = {
    role: "admin", // или "organizer"
    name: "Admin",
  };

  // защита
  if (!user) {
    router.push("/");
    return null;
  }

  const navItems = [
    { label: "Дашборд", href: "/admin", roles: ["admin", "organizer"], icon: LayoutDashboard },
    {
      label: "Турниры",
      href: "/admin/tournaments",
      roles: ["admin", "organizer"],
      icon: Trophy,
    },
    { label: "Клубы", href: "/admin/clubs", roles: ["admin"], icon: Building2 },
    { label: "Пользователи", href: "/admin/users", roles: ["admin"], icon: Users },
    { label: "Заявки", href: "/admin/requests", roles: ["admin"], icon: FileText },
  ];

  return (
    <div className="admin-layout">
      <AdminSidebar
        pathname={pathname}
        userRole={user.role}
        navItems={navItems}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Закрыть боковое меню"
          className="admin-layout__overlay"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <div className="admin-layout__content">
        <AdminHeader
          pathname={pathname}
          userName={user.name}
          onSidebarToggle={() => setMobileSidebarOpen((prev) => !prev)}
          onLogout={() => {
            // TODO logout
          }}
        />

        <main className="admin-layout__main">{children}</main>
      </div>
    </div>
  );
}
