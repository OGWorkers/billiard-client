"use client";

import { ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Trophy, Building2, Users, FileText, HandCoins, Megaphone, Contact } from "lucide-react";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { tokenService } from "@/lib/tokenService";
import { adminService } from "@/services/admin/adminService";
import "@/styles/admin/AdminLayout.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const isLogin = pathname === "/admin/login";

  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const hasToken = useSyncExternalStore(
    tokenService.subscribe,
    () => Boolean(tokenService.get()),
    () => false,
  );

  useEffect(() => {
    if (!hydrated || isLogin) return;
    if (!hasToken) {
      router.replace("/admin/login");
    }
  }, [hydrated, hasToken, isLogin, router]);

  if (isLogin) {
    return <>{children}</>;
  }

  if (!hydrated || !hasToken) {
    return (
      <div className="admin-layout__auth-pending" role="status" aria-live="polite">
        Проверка доступа…
      </div>
    );
  }

  const user = {
    role: "admin" as const,
    name: "Админ",
  };

  const navItems = [
    { label: "Дашборд", href: "/admin", roles: ["admin", "organizer"], icon: LayoutDashboard },
    { label: "Спонсоры", href: "/admin/sponsors", roles: ["admin"], icon: HandCoins },
    { label: "Реклама", href: "/admin/advertisements", roles: ["admin"], icon: Megaphone },
    { label: "Контакты сайта", href: "/admin/site-contact", roles: ["admin"], icon: Contact },
    { label: "Заявки", href: "/admin/requests", roles: ["admin"], icon: FileText },
    {
      label: "Турниры (скоро)",
      href: "/admin/tournaments",
      roles: ["admin", "organizer"],
      icon: Trophy,
      disabled: true,
    },
    {
      label: "Клубы (скоро)",
      href: "/admin/clubs",
      roles: ["admin"],
      icon: Building2,
      disabled: true,
    },
    {
      label: "Пользователи (скоро)",
      href: "/admin/users",
      roles: ["admin"],
      icon: Users,
      disabled: true,
    },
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
            adminService.logout();
            router.push("/admin/login");
          }}
        />

        <main className="admin-layout__main">{children}</main>
      </div>
    </div>
  );
}
