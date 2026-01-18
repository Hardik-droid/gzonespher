// src/admin/layout/Header.jsx
import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AuthService } from "@admin/core/auth/auth.service";

// --- LABELS for breadcrumbs ---
const LABELS = {
  admin: "Dashboard",
  gameposts: "Game Posts",
  new: "New",
  edit: "Edit",
  preview: "Preview",
};

function useBreadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  return segments.map((seg, idx) => {
    const href = "/" + segments.slice(0, idx + 1).join("/");
    const label = LABELS[seg] || decodeURIComponent(seg);
    return { href, label, isLast: idx === segments.length - 1 };
  });
}

function getInitials(email = "A") {
  const base = email.split("@")[0] || "A";
  const parts = base
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/);
  const [a = "A", b = ""] = parts;
  return (a[0] || "A").toUpperCase() + (b[0] || "").toUpperCase();
}

function ThemeToggle() {
  const [dark, setDark] = React.useState(
    typeof window !== "undefined" && localStorage.getItem("theme") === "dark"
  );

  React.useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  return (
    <button
      type="button"
      onClick={() => setDark((v) => !v)}
      className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
      aria-label="Toggle theme"
    >
      {dark ? (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="currentColor" d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 1 0 9.79 9.79" />
          </svg>
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M6.76 4.84l-1.8-1.79L3.17 4.84l1.79 1.79l1.8-1.79M1 
              13h3v-2H1v2m10 10h2v-3h-2v3m7.66-3.95l1.79 
              1.8l1.79-1.8l-1.79-1.79l-1.79 
              1.79M20 11v2h3v-2h-3m-8-8h2V1h-2v2M6.76 
              19.16l-1.8 1.79l1.8 1.8l1.79-1.8l-1.79-1.79Z"
            />
          </svg>
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}

export default function Header({ onMenuClick }) {
  const [me, setMe] = React.useState(null);
  const crumbs = useBreadcrumbs();

  React.useEffect(() => {
    try {
      const user = AuthService.me();
      setMe(user);
    } catch (error) {
      console.error("Error getting user:", error);
      setMe(null);
    }
  }, []);

  const initials = getInitials(me?.email);

  const [menuOpen, setMenuOpen] = React.useState(false);
  const toggleMenu = () => setMenuOpen((v) => !v);

  // Close menu when clicking outside
  React.useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (!e.target.closest('[role="menu"]') && !e.target.closest('button[aria-label*="user"]')) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [menuOpen]);

  // Config-driven user menu
  const userMenu = [
    { label: "Dashboard", to: "/admin", action: null },
    {
      label: "Logout",
      to: null,
      action: () => {
        AuthService.logout();
        window.location.href = "/admin/login";
      },
      danger: true,
    },
  ];

  return (
    <header className="h-14 flex items-center justify-between px-3 sm:px-4 bg-white/80 backdrop-blur border-b dark:bg-slate-900/70 dark:border-slate-800">
      {/* Left cluster: mobile menu + breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z" />
          </svg>
          Menu
        </button>

        <nav className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300 overflow-x-auto">
          <NavLink to="/admin" className="hover:underline">
            Admin
          </NavLink>
          {crumbs.slice(1).map((c) => (
            <React.Fragment key={c.href}>
              <span className="px-1 text-slate-400">/</span>
              {c.isLast ? (
                <span className="font-medium text-slate-800 dark:text-slate-100 truncate max-w-[10ch] sm:max-w-none">
                  {c.label}
                </span>
              ) : (
                <NavLink
                  to={c.href}
                  className="hover:underline truncate max-w-[10ch] sm:max-w-none"
                >
                  {c.label}
                </NavLink>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right cluster: search + theme + user */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search input */}
        <div className="hidden md:block">
          <div className="relative">
            <input
              type="search"
              placeholder="Search…"
              className="w-56 rounded-md border px-3 py-1.5 text-sm bg-white/90 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:bg-slate-900 dark:border-slate-700"
            />
            <span className="pointer-events-none absolute right-2 top-1.5 text-slate-400">
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M15.5 14h-.79l-.28-.27A6.47 
                  6.47 0 0 0 16 9.5A6.5 6.5 0 1 
                  0 9.5 16c1.61 0 3.09-.59 
                  4.23-1.57l.27.28v.79L20 
                  21.5L21.5 20L15.5 14m-6 
                  0A4.5 4.5 0 1 1 14 
                  9.5A4.5 4.5 0 0 1 9.5 14Z"
                />
              </svg>
            </span>
          </div>
        </div>

        <ThemeToggle />

        {/* User menu */}
        <div className="relative">
          <button
            onClick={toggleMenu}
            className="inline-flex items-center gap-2 focus:outline-none"
          >
            <span className="h-8 w-8 rounded-full bg-indigo-600 text-white grid place-items-center text-sm font-semibold">
              {initials}
            </span>
            <span className="hidden sm:block text-sm text-slate-700 dark:text-slate-200 max-w-[12ch] truncate">
              {me?.email || "admin"}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-slate-400">
              <path fill="currentColor" d="M7 10l5 5l5-5z" />
            </svg>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-44 rounded-lg border bg-white shadow-lg p-1.5 dark:bg-slate-900 dark:border-slate-700 z-50"
            >
              {userMenu.map((item) =>
                item.to ? (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="block w-full text-left px-3 py-2 rounded hover:bg-slate-50 text-sm dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className={`block w-full text-left px-3 py-2 rounded text-sm ${
                      item.danger
                        ? "text-red-600 hover:bg-red-50 dark:hover:bg-slate-800"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    {item.label}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
