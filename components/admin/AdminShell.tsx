"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BellRing,
  ChevronDown,
  FileText,
  Gauge,
  Globe,
  LayoutGrid,
  Lock,
  MessageSquareText,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { AdminSignOut } from "@/components/admin/AdminSignOut";

const navItems = [
  { label: "Mission Control", href: "/mission-control", icon: LayoutGrid },
  { label: "Service Operations", href: "/service-operations", icon: Wrench },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Technicians", href: "/technicians", icon: Truck },
  { label: "Used AC Marketplace", href: "/marketplace", icon: ShoppingBag },
  { label: "CoolBrain AI", href: "/coolbrain", icon: Sparkles },
  { label: "Notifications", href: "/admin/notifications", icon: BellRing },
  { label: "Orders", href: "/orders", icon: FileText },
  { label: "Analytics", href: "/analytics", icon: TrendingUp },
  { label: "Social Hub", href: "/social-hub", icon: MessageSquareText },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Audit Logs", href: "/audit-logs", icon: Lock },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="brand-mark">
            <Gauge size={18} />
          </div>
          <div>
            <strong>CoolCycle Hub</strong>
            <small>Buy. Service. Reuse.</small>
          </div>
        </div>

        <div className="admin-user-card">
          <div className="admin-avatar">AD</div>
          <div>
            <strong>Administrator</strong>
            <span>Verified admin account</span>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href === "/mission-control" &&
                pathname?.startsWith("/mission-control"));

            return (
              <Link
                key={label}
                href={href}
                className={
                  isActive ? "admin-nav-item active" : "admin-nav-item"
                }
              >
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-promo">
          <div className="promo-icon">
            <Globe size={16} />
          </div>
          <strong>Carbon-Optimized.</strong>
          <span>Planet-Positive.</span>
        </div>

        <div className="admin-version">v2.8.1</div>
      </aside>

      <div className="admin-main-panel">
        <header className="admin-header">
          <label className="admin-search" aria-label="Global search">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search orders, customers, jobs..."
            />
          </label>

          <div className="admin-header-actions">
            <button
              type="button"
              className="icon-button subtle"
              aria-label="Notifications"
            >
              <Bell size={16} />
            </button>
            <button
              type="button"
              className="icon-button subtle"
              aria-label="Theme toggle"
            >
              <Sparkles size={16} />
            </button>
            <div className="admin-profile-pill">
              <div className="admin-avatar mini">AD</div>
              <span>Admin</span>
              <ChevronDown size={14} />
            </div>
            <AdminSignOut />
            <button
              type="button"
              className="cool-button cool-button-primary admin-create-button"
            >
              <Plus size={16} />
              Create
            </button>
          </div>
        </header>

        <main className="admin-main-content">{children}</main>
      </div>
    </div>
  );
}
