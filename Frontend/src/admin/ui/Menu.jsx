// ---------------------------
// src/admin/core/ui/Menu.jsx (Row “more” popover)
// ---------------------------
import React, { useEffect, useRef, useState } from "react";

export default function Menu({ buttonClass = "", children, label = "More" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={
          "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-sm hover:bg-gray-50 " +
          buttonClass
        }
        aria-haspopup="menu"
        aria-expanded={open}
      >
        ⋯<span className="sr-only">{label}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 rounded-xl border bg-white shadow-lg p-1 z-10">
          {children}
        </div>
      )}
    </div>
  );
}

export function MenuItem({ onClick, children, danger = false }) {
  return (
    <button
      onClick={onClick}
      className={
        "w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-sm " +
        (danger ? "text-red-600 hover:bg-red-50" : "text-gray-800")
      }
      role="menuitem"
    >
      {children}
    </button>
  );
}
