// src/admin/layout/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";

// --- Inline icons (minimal, extendable) ---
const IconGames = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...props}>
    <path
      fill="currentColor"
      d="M7 6h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Zm2 3H7v2h2V9Zm8 0h-2v2h2V9Zm-6 6h2v-2h-2v2Z"
    />
  </svg>
);

// Example placeholders for future modules
const IconReviews = (props) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...props}>
    <path
      fill="currentColor"
      d="M4 4h16v12H5.17L4 17.17V4m0-2a2 2 0 0 0-2 2v20l4-4h14a2 2 0 0 0 2-2V4a2 
         2 0 0 0-2-2H4Z"
    />
  </svg>
);

const SectionLabel = ({ children }) => (
  <div className="px-3 pt-3 pb-1 text-[11px] uppercase tracking-wide text-slate-500/80 dark:text-slate-400/70">
    {children}
  </div>
);

function NavItem({ to, label, Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition",
          "focus:outline-none focus:ring-2 focus:ring-blue-500/30",
          isActive
            ? "bg-blue-50 text-blue-700 dark:bg-slate-800/70 dark:text-blue-300"
            : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/60",
        ].join(" ")
      }
    >
      <span
        className={[
          "inline-flex h-8 w-8 items-center justify-center rounded-md",
          "bg-white shadow-sm border text-slate-600",
          "group-hover:shadow group-hover:border-slate-300",
          "dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300",
        ].join(" ")}
      >
        <Icon />
      </span>
      <span className="truncate">{label}</span>
      <span className="ml-auto h-2 w-2 rounded-full bg-transparent group-[.active]:bg-blue-500" />
    </NavLink>
  );
}

// --- CONFIG ---
const NAV_SECTIONS = [
  {
    label: "Content",
    items: [
      { to: "/admin/gameposts", label: "Game Posts", Icon: IconGames },
      { to: "/admin/reviews", label: "Reviews", Icon: IconReviews },
      // future: critics, chat, etc.
    ],
  },
];

export default function Sidebar() {
  return (
    <nav className="select-none">
      {/* Brand */}
      <div className="px-3 py-2 mb-1">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">GzoneSphere</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Admin Console</div>
      </div>

      {/* Sections driven by config */}
      {NAV_SECTIONS.map((section) => (
        <div key={section.label}>
          <SectionLabel>{section.label}</SectionLabel>
          <div className="px-2 space-y-1">
            {section.items.map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
          </div>
        </div>
      ))}

      {/* Footer */}
      <div className="mt-6 border-t border-slate-200/70 dark:border-slate-800 pt-3 px-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span>v0.1</span>
          <a
            href="#"
            className="hover:text-slate-700 dark:hover:text-slate-200 underline decoration-dotted"
          >
            Help
          </a>
        </div>
      </div>
    </nav>
  );
}
