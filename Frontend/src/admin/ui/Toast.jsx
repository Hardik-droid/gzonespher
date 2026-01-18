// src/admin/ui/Toast.jsx
import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";

/**
 * Context shape:
 * {
 *   push(message, { type, ttl, action }),
 *   success(message, opts),
 *   error(message, opts),
 *   info(message, opts),
 *   showToast(message, type = "info", opts), // compat
 *   remove(id),
 *   clear()
 * }
 */
const ToastCtx = createContext({
  push: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
  showToast: () => {},
  remove: () => {},
  clear: () => {},
});

export function useToast() {
  return useContext(ToastCtx);
}

export default function ToastProvider({ children, placement = "top" }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(1);

  const remove = useCallback((id) => setToasts((s) => s.filter((t) => t.id !== id)), []);
  const clear = useCallback(() => setToasts([]), []);

  const push = useCallback((message, opts = {}) => {
    const id = idRef.current++;
    const toast = {
      id,
      message,
      type: opts.type || "success",
      ttl: Number.isFinite(opts.ttl) ? opts.ttl : 3000, // 0 = manual dismiss
      action: opts.action, // { label, onClick }
    };
    setToasts((s) => [...s, toast]);
    return id;
  }, []);

  // Back-compat shim for callers using showToast(msg, type)
  const showToast = useCallback((message, type = "info", opts = {}) => {
    return push(message, { ...opts, type });
  }, [push]);

  const api = useMemo(
    () => ({
      push,
      success: (msg, o) => push(msg, { ...o, type: "success" }),
      error: (msg, o) => push(msg, { ...o, type: "error" }),
      info: (msg, o) => push(msg, { ...o, type: "info" }),
      showToast,
      remove,
      clear,
    }),
    [push, remove, clear, showToast]
  );

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div
        className={`fixed inset-x-0 z-50 pointer-events-none ${
          placement === "top" ? "top-3" : "bottom-3"
        }`}
      >
        <div className="w-full flex justify-center">
          <div className="w-full max-w-md space-y-2 px-3">
            {toasts.map((t) => (
              <ToastItem key={t.id} toast={t} onClose={() => remove(t.id)} />
            ))}
          </div>
        </div>
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ toast, onClose }) {
  useEffect(() => {
    if (!toast.ttl) return;
    const id = setTimeout(onClose, toast.ttl);
    return () => clearTimeout(id);
  }, [toast.ttl, onClose]);

  const dotColor =
    toast.type === "success"
      ? "bg-green-500"
      : toast.type === "error"
      ? "bg-red-500"
      : toast.type === "info"
      ? "bg-blue-500"
      : "bg-gray-400";

  return (
    <div
      className="pointer-events-auto rounded-2xl shadow-lg border bg-white/95 backdrop-blur p-3 flex items-start gap-3 transition"
      role="status"
      aria-live="polite"
    >
      <span className={`mt-1 h-2.5 w-2.5 rounded-full ${dotColor}`} aria-hidden />
      <div className="text-sm text-gray-800">
        {toast.message}
        {toast.action && (
          <button
            onClick={() => {
              toast.action?.onClick?.();
              onClose();
            }}
            className="ml-3 underline text-xs text-gray-600 hover:text-gray-900"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        onClick={onClose}
        className="ml-auto shrink-0 rounded-full px-2 py-1 text-xs text-gray-500 hover:text-gray-800"
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
}
