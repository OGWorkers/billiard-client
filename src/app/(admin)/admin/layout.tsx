"use client";

import { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import "@/styles/admin/AdminLayout.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // 🔐 тут потом подключишь реальную авторизацию
  const user = {
    role: "admin", // или "organizer"
    name: "Admin",
  };

  // 🚫 защита
  if (!user) {
    router.push("/");
    return null;
  }

  // 📌 навигация (можно потом вынести)
  const navItems = [
    { label: "Дашборд", href: "/admin", roles: ["admin", "organizer"] },
    {
      label: "Турниры",
      href: "/admin/tournaments",
      roles: ["admin", "organizer"],
    },
    { label: "Клубы", href: "/admin/clubs", roles: ["admin"] },
    { label: "Пользователи", href: "/admin/users", roles: ["admin"] },
    { label: "Заявки", href: "/admin/requests", roles: ["admin"] },
  ];

  return (
    <div className="admin-layout">
      <AdminSidebar pathname={pathname} userRole={user.role} navItems={navItems} />

      <div className="admin-layout__content">
        <AdminHeader
          pathname={pathname}
          userName={user.name}
          onLogout={() => {
            // TODO logout
          }}
        />

        <main className="admin-layout__main">{children}</main>
      </div>
    </div>
  );
}
