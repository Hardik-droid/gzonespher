import React from "react";

export default function Spinner({ size = "md", message = "", fullScreen = false }) {
  const sizeClasses = {
    sm: "h-4 w-4 border-t border-b",
    md: "h-6 w-6 border-t-2 border-b-2",
    lg: "h-8 w-8 border-t-2 border-b-2",
    xl: "h-12 w-12 border-t-2 border-b-2",
  };

  const containerClass = fullScreen
    ? "fixed inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center"
    : "flex flex-col items-center justify-center p-4";

  return (
    <div className={containerClass}>
      <div
        className={`animate-spin rounded-full ${sizeClasses[size]} border-blue-600 dark:border-blue-400`}
        role="status"
        aria-label="Loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
      {message && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{message}</p>}
    </div>
  );
}
