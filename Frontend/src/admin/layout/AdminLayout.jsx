// src/admin/layout/AdminLayout.jsx
import React, { useState, useEffect, useRef } from "react";
import { Outlet } from "react-router-dom";
import Header from "@admin/layout/Header.jsx";
import Sidebar from "@admin/layout/Sidebar.jsx";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const drawerRef = useRef(null);

  // Close drawer on Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900 
                    dark:from-slate-900 dark:to-slate-950 dark:text-slate-100"
    >
      {/* Skip link for accessibility */}
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] 
                   bg-white text-slate-900 px-3 py-2 rounded shadow"
      >
        Skip to content
      </a>

      {/* Header (sticky) */}
      <div
        className="sticky top-0 z-40 bg-white/80 backdrop-blur 
                      supports-[backdrop-filter]:bg-white/60 border-b 
                      dark:bg-slate-900/70 dark:border-slate-800"
      >
        <Header onMenuClick={() => setSidebarOpen(true)} />
      </div>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside
          className="hidden lg:block w-64 shrink-0 border-r bg-white/70 backdrop-blur 
                     supports-[backdrop-filter]:bg-white/60
                     dark:bg-slate-900/60 dark:border-slate-800
                     sticky top-[56px] h-[calc(100vh-56px)] overflow-y-auto"
          aria-label="Sidebar"
        >
          <div className="p-3">
            <Sidebar />
          </div>
        </aside>

        {/* Mobile menu floating button */}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden fixed top-[72px] left-4 z-30 inline-flex items-center gap-2 
                     rounded-lg border bg-white/90 px-3 py-2 text-sm shadow hover:bg-slate-50
                     dark:bg-slate-800/90 dark:border-slate-700 dark:hover:bg-slate-700"
          aria-label="Open menu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-80">
            <path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z" />
          </svg>
          Menu
        </button>

        {/* Mobile sidebar drawer */}
        {sidebarOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer */}
            <div
              ref={drawerRef}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 transform transition-transform duration-200
                         bg-white shadow-xl border-r p-3 overflow-y-auto
                         dark:bg-slate-900 dark:border-slate-800 lg:hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold opacity-70 px-1">Navigation</div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex items-center rounded-md border px-2 py-1 text-sm 
                             hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>
              <Sidebar />
            </div>
          </>
        )}

        {/* Main content area */}
        <main id="admin-content" className="flex-1 w-full">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="mx-auto w-full max-w-7xl">
              <div
                className="bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80 
                              border rounded-2xl shadow-sm p-4 sm:p-6
                              dark:bg-slate-900/70 dark:border-slate-800"
              >
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Optional footer */}
      {/* <footer className="border-t px-6 py-4 text-sm text-slate-500 dark:border-slate-800">
        <div className="max-w-7xl mx-auto">&copy; {new Date().getFullYear()} GzoneSphere</div>
      </footer> */}
    </div>
  );
}
