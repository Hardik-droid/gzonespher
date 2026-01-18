import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GamePosts } from "@/admin/modules/gameposts/service/gameposts.service.js";
import NiceTable from "@/admin/ui/NiceTable.jsx";
import ToastProvider, { useToast } from "@/admin/ui/Toast.jsx";
import Spinner from "@/admin/ui/Spinner.jsx";

/* ------------------ UI helper ------------------ */
const StatusBadge = React.memo(({ status }) => {
  const map = {
    draft: "bg-gray-100 text-gray-800 ring-1 ring-gray-200",
    scheduled: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
    published: "bg-green-50 text-green-700 ring-1 ring-green-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
        map[status] || "bg-gray-100"
      }`}
    >
      {status || "—"}
    </span>
  );
});
StatusBadge.displayName = "StatusBadge";

/* ------------------ Reusable Modal ------------------ */
const Modal = React.memo(({ open, title, children, onClose }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute left-1/2 top-32 -translate-x-1/2 w-full max-w-md">
        <div className="bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-xl shadow-lg p-4">
          <div id="modal-title" className="text-base font-semibold mb-2">{title}</div>
          <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div>
        </div>
      </div>
    </div>
  );
});
Modal.displayName = "Modal";

/* ------------------ Main List ------------------ */
export default function List() {
  const nav = useNavigate();
  const { showToast } = useToast();

  // data state
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // confirmation modal state
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // filters
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  // sorting
  const [sortKey, setSortKey] = useState("updated_at");
  const [sortDir, setSortDir] = useState("desc");

  // pagination
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  // debounce search with proper cleanup
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [qInput]);

  // reset page when filters/sort change
  useEffect(() => {
    setPage(1);
  }, [q, status, sortKey, sortDir]);

  // fetch posts (sorted by service to keep consistent)
  const load = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    let cancelled = false;

    try {
      const data = await GamePosts.list({
        status,
        q,
        sort: sortKey,
        dir: sortDir,
      });
      
      if (!cancelled) {
        setRows(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      if (!cancelled) {
        const errorMessage = e?.message || "Failed to load posts. Please try again.";
        setErrorMsg(errorMessage);
        showToast(errorMessage, "error");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }

    return () => {
      cancelled = true;
    };
  }, [status, q, sortKey, sortDir, showToast]);

  useEffect(() => {
    const cleanup = load();
    return () => {
      if (cleanup && typeof cleanup === "function") {
        cleanup();
      }
    };
  }, [load]);

  // client-side sort fallback (handles date keys precisely in case service ignores sort)
  const processed = useMemo(() => {
    const isDateKey = (k) => /_at$/.test(k);
    const sorted = [...rows].sort((a, b) => {
      const A = a?.[sortKey];
      const B = b?.[sortKey];
      if (A == null && B == null) return 0;
      if (A == null) return sortDir === "asc" ? -1 : 1;
      if (B == null) return sortDir === "asc" ? 1 : -1;

      if (isDateKey(sortKey)) {
        const aT = Date.parse(A) || 0;
        const bT = Date.parse(B) || 0;
        return sortDir === "asc" ? aT - bT : bT - aT;
      }
      // string/number fallback
      if (typeof A === "string" && typeof B === "string") {
        return sortDir === "asc" ? A.localeCompare(B) : B.localeCompare(A);
      }
      return sortDir === "asc" ? (A > B ? 1 : -1) : (A < B ? 1 : -1);
    });
    return sorted;
  }, [rows, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(processed.length / size));
  const current = processed.slice((page - 1) * size, page * size);

  const toggleSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  // confirm + delete
  const handleDelete = React.useCallback(async () => {
    if (!deleteId) return;
    try {
      setBusy(true);
      await GamePosts.remove(deleteId);
      showToast("Game post deleted 🗑", "success");
      setConfirmDelete(false);
      setDeleteId(null);
      await load();
    } catch (err) {
      console.error(err);
      const errorMessage = err?.message || "Delete failed. Please try again.";
      showToast(errorMessage, "error");
    } finally {
      setBusy(false);
    }
  }, [deleteId, load, showToast]);

  // table columns (memoized)
  const columns = React.useMemo(
    () => [
      { key: "title", label: "Title", sortable: true },
      {
        key: "status",
        label: "Status",
        sortable: true,
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "publish_at",
        label: "Publish At",
        sortable: true,
        render: (row) => {
          if (!row.publish_at) return "—";
          try {
            return new Date(row.publish_at).toLocaleString();
          } catch {
            return "—";
          }
        },
      },
      {
        key: "updated_at",
        label: "Updated",
        sortable: true,
        render: (row) => {
          if (!row.updated_at && !row.created_at) return "—";
          try {
            const date = row.updated_at || row.created_at;
            return new Date(date).toLocaleString();
          } catch {
            return "—";
          }
        },
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/admin/gameposts/${row.id}/edit`}
              className="text-blue-600 hover:underline text-sm dark:text-blue-400"
            >
              Edit
            </Link>
            <Link
              to={`/admin/gameposts/${row.id}/preview`}
              className="text-gray-700 hover:underline text-sm dark:text-gray-300"
              title="Admin Preview (devices, dark mode)"
            >
              Preview
            </Link>
            <button
              onClick={() => {
                setDeleteId(row.id);
                setConfirmDelete(true);
              }}
              className="text-red-600 hover:underline text-sm dark:text-red-400"
              aria-label={`Delete ${row.title || row.id}`}
            >
              Delete
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6 relative">
      {/* Spinner overlay */}
      {(loading || busy) && (
        <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 flex items-center justify-center z-50">
          <Spinner />
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">🎮 Game Posts</h1>
        <button
          onClick={() => nav("/admin/gameposts/new")}
          className="px-3 py-2 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"
        >
          + New Game
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          className="border rounded px-3 py-2 text-sm shadow-sm"
          placeholder="Search by title…"
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
        />
        <select
          className="border rounded px-3 py-2 text-sm shadow-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="published">Published</option>
        </select>

        <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
          Sort by:
          <select
            className="border rounded px-2 py-1"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value)}
          >
            <option value="updated_at">Updated</option>
            <option value="publish_at">Publish At</option>
            <option value="title">Title</option>
          </select>
          <button
            className="border rounded px-2 py-1"
            onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            title="Toggle sort order"
          >
            {sortDir === "asc" ? "↑ asc" : "↓ desc"}
          </button>
        </div>
      </div>

      {/* Empty state */}
      {!loading && rows.length === 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-600">
          No game posts yet. Click <span className="font-semibold">+ New Game</span> to create one.
        </div>
      )}

      {/* Table */}
      <NiceTable
        columns={columns}
        data={current}
        loading={loading}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={toggleSort}
      />

      {/* Pagination */}
      <div className="flex flex-wrap gap-3 justify-between items-center text-sm mt-3">
        <div>
          Page {page} of {pageCount} ({processed.length} items)
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1">
            <span>Rows:</span>
            <select
              className="border rounded px-2 py-1"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value) || 10);
                setPage(1);
              }}
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
          >
            ← Prev
          </button>
          <button
            disabled={page === pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="bg-red-50 text-red-700 border border-red-200 px-3 py-2 rounded-md">
          {errorMsg}
        </div>
      )}

      {/* Confirm Delete Modal */}
      <Modal open={confirmDelete} title="Delete this post?" onClose={() => setConfirmDelete(false)}>
        <p className="mb-4">This action cannot be undone. The post will be removed from the list.</p>
        <div className="flex justify-end gap-2">
          <button
            className="px-3 py-1.5 text-sm rounded-md border hover:bg-slate-50"
            onClick={() => setConfirmDelete(false)}
          >
            Cancel
          </button>
          <button
            className="px-3 py-1.5 text-sm rounded-md bg-red-600 text-white hover:bg-red-700"
            onClick={handleDelete}
            disabled={busy}
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
