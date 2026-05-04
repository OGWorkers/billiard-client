"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  roles: string[];
  icon?: LucideIcon;
  disabled?: boolean;
};

type AdminSidebarProps = {
  pathname: string;
  userRole: string;
  navItems: AdminNavItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export default function AdminSidebar({
  pathname,
  userRole,
  navItems,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`admin-layout__sidebar${collapsed ? " admin-layout__sidebar--collapsed" : ""}${mobileOpen ? " admin-layout__sidebar--mobile-open" : ""}`}
    >
      <div className="admin-layout__sidebar-header">
        {!collapsed && (
          <span className="admin-layout__sidebar-title">Админ панель</span>
        )}
        <button
          className="admin-layout__sidebar-toggle"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="admin-layout__nav">
        {navItems
          .filter((item) => item.roles.includes(userRole))
          .map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const className = `admin-layout__nav-link${isActive ? " admin-layout__nav-link--active" : ""}${item.disabled ? " admin-layout__nav-link--disabled" : ""}`;

            if (item.disabled) {
              return (
                <span
                  key={item.href}
                  title={item.label}
                  aria-disabled="true"
                  className={className}
                >
                  {Icon && (
                    <span className="admin-layout__nav-link-icon">
                      <Icon size={20} />
                    </span>
                  )}
                  {!collapsed && (
                    <span className="admin-layout__nav-link-label">{item.label}</span>
                  )}
                </span>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={className}
              >
                {Icon && (
                  <span className="admin-layout__nav-link-icon">
                    <Icon size={20} />
                  </span>
                )}
                {!collapsed && (
                  <span className="admin-layout__nav-link-label">{item.label}</span>
                )}
              </Link>
            );
          })}
      </nav>
    </aside>
  );
}
