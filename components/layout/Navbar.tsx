"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Bell,
  Moon,
  ShoppingBag,
  Snowflake,
  Sun,
  User,
  Menu,
  X,
} from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { dark, toggleTheme, cartCount, unreadCount } = useApp();
  const pathname = usePathname();

  const navLinks = [
    { label: "Shop", href: "/shop" },
    { label: "Services", href: "/services" },
    { label: "Used AC", href: "/marketplace" },
    { label: "Why CoolCycle", href: "/#why" },
    { label: "CoolBrain", href: "/coolbrain" },
  ];

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          href="/"
          className="brand-lockup"
          onClick={() => window.dispatchEvent(new Event("coolcycle:logo-tap"))}
        >
          <span className="brand-mark">
            <Snowflake size={20} />
          </span>
          <span>
            <strong>CoolCycle</strong>
            <small>Buy. Service. Resell.</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const isActive =
              link.href.startsWith("/") && !link.href.includes("#")
                ? pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href))
                : false;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={
                  isActive ? "text-[var(--cool-primary)] font-black" : ""
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          {/* Notifications button */}
          <Link
            href="/notifications"
            className="icon-button subtle relative"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[var(--cool-primary)] ring-2 ring-[var(--cool-background)]" />
            )}
          </Link>

          {/* Cart button */}
          <Link
            href="/cart"
            className="icon-button subtle relative"
            aria-label="Cart"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[var(--cool-primary)] text-[#042A3A] text-[10px] font-black flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Account button */}
          <Link
            href="/account"
            className={`icon-button subtle ${pathname === "/account" ? "text-[var(--cool-primary)] ring-1 ring-[var(--cool-primary)]" : ""}`}
            aria-label="Account"
          >
            <User size={18} />
          </Link>

          {/* Theme toggle */}
          <button
            type="button"
            className="icon-button subtle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Book Service CTA */}
          <Link
            href="/services"
            className="cool-button cool-button-primary header-cta"
          >
            Book a Service <ArrowRight size={16} />
          </Link>

          {/* Mobile hamburger button */}
          <button
            type="button"
            className="icon-button mobile-only"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mobile-nav"
          >
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
                <ArrowRight size={16} />
              </Link>
            ))}
            <Link href="/cart" onClick={() => setMobileMenuOpen(false)}>
              <span>Cart ({cartCount})</span>
              <ArrowRight size={16} />
            </Link>
            <Link href="/account" onClick={() => setMobileMenuOpen(false)}>
              <span>Customer Account</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/services"
              className="bg-[var(--cool-primary)]/10 text-[var(--cool-primary)]"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>Book a Service</span>
              <ArrowRight size={16} />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
