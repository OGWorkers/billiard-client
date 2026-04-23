"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
    { label: "Dashboard", href: "/admin", roles: ["admin", "organizer"] },
    {
      label: "Tournaments",
      href: "/admin/tournaments",
      roles: ["admin", "organizer"],
    },
    { label: "Clubs", href: "/admin/clubs", roles: ["admin"] },
    { label: "Requests", href: "/admin/requests", roles: ["admin"] },
  ];

  return (
    <div className="min-h-screen flex bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
        <div className="mb-6 text-lg font-semibold">Admin Panel</div>

        <nav className="flex flex-col gap-2">
          {navItems
            .filter((item) => item.roles.includes(user.role))
            .map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm transition
                    ${
                      isActive
                        ? "bg-[hsl(var(--primary))] text-black"
                        : "hover:bg-[hsl(var(--muted))]"
                    }
                  `}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-14 flex items-center justify-between px-6 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          <div className="text-sm text-[hsl(var(--foreground))]">
            {pathname}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm opacity-70">{user.name}</span>

            <button
              className="text-sm px-3 py-1 rounded bg-[hsl(var(--muted))] hover:bg-[hsl(var(--border))]"
              onClick={() => {
                // TODO logout
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
