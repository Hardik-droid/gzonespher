// src/admin/modules/gameposts/pages/Editor.jsx
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import GamePostEditor from "@/pages/gameposteditor.jsx";
import { GamePosts } from "@/admin/modules/gameposts/service/gameposts.service.js";
import { transformEditorPayloadToAPI, transformAPIToEditorPayload } from "@/admin/modules/gameposts/service/payload-mapper.js";
import { useToast } from "@/admin/ui/Toast.jsx";
import Spinner from "@/admin/ui/Spinner.jsx";

/* ------------------ Reusable ConfirmModal ------------------ */
function ConfirmModal({
  open,
  title,
  message,
  children,
  confirmText,
  confirmColor = "blue",
  onConfirm,
  onClose,
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const colorMap = {
    blue: "bg-blue-600 hover:bg-blue-700",
    green: "bg-green-600 hover:bg-green-700",
    red: "bg-red-600 hover:bg-red-700",
    indigo: "bg-indigo-600 hover:bg-indigo-700",
    gray: "bg-slate-600 hover:bg-slate-700",
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute left-1/2 top-20 -translate-x-1/2 w-full max-w-md">
        <div className="bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-xl shadow-lg p-4">
          <div className="text-base font-semibold mb-2">{title}</div>
          {message && (
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{message}</p>
          )}
          {children}
          <div className="flex justify-end gap-2 mt-4">
            <button className="px-3 py-1.5 text-sm rounded-md border" onClick={onClose}>
              Cancel
            </button>
            <button
              className={`px-3 py-1.5 text-sm rounded-md text-white ${colorMap[confirmColor]}`}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------ helpers ------------------ */
const pad2 = (n) => String(n).padStart(2, "0");
const nextRoundedHalfHourLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() + (30 - (d.getMinutes() % 30 || 30)));
  d.setSeconds(0, 0);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(
    d.getHours()
  )}:${pad2(d.getMinutes())}`;
};
const toIsoIfValid = (val) => {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d.toISOString();
};

/* ------------------ Editor Page ------------------ */
export default function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { showToast } = useToast();

  const [workingId, setWorkingId] = React.useState(id || "");
  const [existingPayload, setExistingPayload] = React.useState(null);
  const [existingStatus, setExistingStatus] = React.useState("draft");
  const [loading, setLoading] = React.useState(true);

  const [busy, setBusy] = React.useState(false);
  const [confirmPublish, setConfirmPublish] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [confirmSchedule, setConfirmSchedule] = React.useState(false);
  const [confirmUpdate, setConfirmUpdate] = React.useState(false);
  const [confirmDraft, setConfirmDraft] = React.useState(false);
  const [confirmPreview, setConfirmPreview] = React.useState(false);
  const [scheduleAt, setScheduleAt] = React.useState(nextRoundedHalfHourLocal());

  const [dirty, setDirty] = React.useState(false);

  // Keep a live snapshot of the editor payload
  const latestPayloadRef = React.useRef(existingPayload || null);

  /* warn before closing tab */
  React.useEffect(() => {
    const handler = (e) => {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  /* load existing post */
  React.useEffect(() => {
    let alive = true;
    let mounted = true;

    (async () => {
      try {
        if (id) {
          setLoading(true);
          const row = await GamePosts.get(id);
          
          if (!alive || !mounted) return;

          if (!row) {
            showToast("Post not found", "error");
            nav("/admin/gameposts");
            return;
          }

          // Transform API format to Editor format
          const editorPayload = transformAPIToEditorPayload(row);
          setExistingPayload(editorPayload);
          latestPayloadRef.current = editorPayload;

          setExistingStatus(row?.status || "draft");
          if (row?.publish_at) {
            try {
              const local = new Date(row.publish_at);
              if (!isNaN(local.getTime())) {
                setScheduleAt(
                  `${local.getFullYear()}-${pad2(local.getMonth() + 1)}-${pad2(
                    local.getDate()
                  )}T${pad2(local.getHours())}:${pad2(local.getMinutes())}`
                );
              }
            } catch (dateErr) {
              console.warn("Invalid publish_at date:", row.publish_at);
            }
          }
          setWorkingId(id);
        } else {
          // New post
          setExistingPayload(null);
          latestPayloadRef.current = null;
          setExistingStatus("draft");
        }
      } catch (error) {
        if (alive && mounted) {
          const errorMessage = error?.message || "Failed to load post";
          showToast(errorMessage, "error");
          console.error("Error loading post:", error);
        }
      } finally {
        if (alive && mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      alive = false;
      mounted = false;
    };
  }, [id, showToast, nav]);

  const validateSchedule = (localVal) => {
    const iso = toIsoIfValid(localVal);
    if (!iso) return { ok: false, iso: null, reason: "Invalid date/time" };
    if (new Date(iso).getTime() <= Date.now() + 30_000) {
      return { ok: false, iso: null, reason: "Pick a time in the future" };
    }
    return { ok: true, iso, reason: "" };
  };

  const onAction = async (action, payload) => {
    try {
      setBusy(true);

      // Validate payload
      if (!payload || typeof payload !== "object") {
        showToast("Invalid data. Please check your input.", "error");
        setBusy(false);
        return;
      }

      const title = (payload?.title || "").trim();
      if (!title && action !== "draft") {
        showToast("Title is required", "error");
        setBusy(false);
        return;
      }

      let publishAtIso = null;
      if (action === "schedule") {
        const { ok, iso, reason } = validateSchedule(payload?.publishDate || scheduleAt);
        if (!ok) {
          showToast(`Cannot schedule: ${reason}`, "error");
          setBusy(false);
          return;
        }
        publishAtIso = iso;
      } else if (action === "publish") {
        publishAtIso = new Date().toISOString();
      } else if (payload?.publishDate) {
        publishAtIso = toIsoIfValid(payload.publishDate);
      }

      // decide status
      const statusFromAction =
        action === "draft"
          ? "draft"
          : action === "publish"
          ? "published"
          : action === "schedule"
          ? "scheduled"
          : action === "update"
          ? existingStatus || "published"
          : payload?.status || existingStatus || "draft";

      // Transform Editor format to API format
      const apiPayload = transformEditorPayloadToAPI(payload);
      
      // Build final record for API
      // Spread apiPayload first, then override with our computed values
      // Spread apiPayload first, then override with our computed values
      const record = {
        ...apiPayload, // Spread transformed payload
        // Override with our computed values
        id: id || workingId || undefined, // Let service generate if new
        title: title || apiPayload.title || "Untitled",
        status: statusFromAction,
        publish_at: publishAtIso,
      };

      // upsert returns the final ID
      const finalId = await GamePosts.upsert(record);
      setWorkingId(finalId);
      setDirty(false);

      if (action === "preview") {
        showToast("Preview ready 👀", "info");
        // Open Admin Preview so you can switch devices/dark mode
        window.open(`/admin/gameposts/${finalId}/preview`, "_blank");
        return;
      }

      showToast(
        action === "publish"
          ? "Game published ✅"
          : action === "schedule"
          ? "Game scheduled ⏰"
          : action === "draft"
          ? "Saved as draft 💾"
          : "Changes saved ✨",
        "success"
      );

      if (["publish", "schedule"].includes(action)) {
        nav("/admin/gameposts");
      }
    } catch (error) {
      const errorMessage = error?.message || "Something went wrong. Please try again.";
      showToast(errorMessage, "error");
      console.error("Error in onAction:", error);
    } finally {
      setBusy(false);
      setConfirmPublish(false);
      setConfirmSchedule(false);
      setConfirmDraft(false);
      setConfirmUpdate(false);
      setConfirmPreview(false);
    }
  };

  const handleDelete = async () => {
    if (!id && !workingId) {
      setConfirmDelete(false);
      showToast("Nothing to delete yet", "info");
      return;
    }
    try {
      setBusy(true);
      await GamePosts.remove(id || workingId);
      showToast("Post deleted 🗑", "success");
      setConfirmDelete(false);
      nav("/admin/gameposts");
    } catch (error) {
      const errorMessage = error?.message || "Delete failed. Please try again.";
      showToast(errorMessage, "error");
      console.error("Error deleting post:", error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 relative">
      {busy && (
        <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
          <Spinner size="lg" message="Saving..." />
        </div>
      )}

      {/* Action Bar */}
      <div className="sticky -top-6 z-30">
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur border rounded-xl shadow-sm px-3 sm:px-4 py-2 flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-semibold">
              {id ? `Edit Post` : "New Game Post"}
            </h1>
            <span className="text-xs text-slate-500">
              — save, publish, schedule or preview {dirty ? "(unsaved changes)" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setConfirmDraft(true)}
              className="px-3 py-1.5 rounded-md border text-sm"
            >
              💾 Save Draft
            </button>
            <button
              onClick={() => setConfirmSchedule(true)}
              className="px-3 py-1.5 rounded-md border text-sm"
            >
              ⏰ Schedule
            </button>
            <button
              onClick={() => setConfirmPublish(true)}
              className="px-3 py-1.5 rounded-md bg-green-600 text-white text-sm"
            >
              🚀 Publish
            </button>
            <button
              onClick={() => setConfirmPreview(true)}
              className="px-3 py-1.5 rounded-md bg-slate-600 text-white text-sm"
            >
              👀 Preview
            </button>
            {(id || workingId) && (
              <button
                onClick={() => setConfirmUpdate(true)}
                className="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm"
              >
                ✨ Update
              </button>
            )}
            {(id || workingId) && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="px-3 py-1.5 rounded-md bg-red-600 text-white text-sm"
              >
                🗑 Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mt-2">
        {loading ? (
          <div className="h-48 grid place-items-center text-slate-500">Loading…</div>
        ) : (
          <GamePostEditor
            existingPost={existingPayload}
            onAction={onAction}
            onDirtyChange={setDirty}
            // NEW: keep a live snapshot of the form data so Confirm modals can pass it
            onPayloadChange={(payload) => {
              latestPayloadRef.current = payload;
            }}
          />
        )}
      </div>

      {/* Confirm Modals */}
      <ConfirmModal
        open={confirmDraft}
        title="Save as draft?"
        message="This will save your progress without publishing."
        confirmText="Save draft"
        confirmColor="gray"
        onConfirm={() =>
          onAction("draft", { ...(latestPayloadRef.current || {}), status: "draft" })
        }
        onClose={() => setConfirmDraft(false)}
      />

      <ConfirmModal
        open={confirmPublish}
        title="Publish now?"
        message="This will make the game post visible immediately."
        confirmText="Publish"
        confirmColor="green"
        onConfirm={() =>
          onAction("publish", { ...(latestPayloadRef.current || {}), status: "published" })
        }
        onClose={() => setConfirmPublish(false)}
      />

      <ConfirmModal
        open={confirmSchedule}
        title="Schedule post"
        confirmText="Schedule"
        confirmColor="blue"
        onConfirm={() =>
          onAction("schedule", {
            ...(latestPayloadRef.current || {}),
            status: "scheduled",
            publishDate: scheduleAt,
          })
        }
        onClose={() => setConfirmSchedule(false)}
      >
        <label className="block text-xs mb-1">Publish at</label>
        <input
          type="datetime-local"
          value={scheduleAt}
          onChange={(e) => setScheduleAt(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm"
        />
      </ConfirmModal>

      <ConfirmModal
        open={confirmPreview}
        title="Preview this post?"
        message="This will save your latest changes as a draft and open the Admin Preview."
        confirmText="Preview"
        confirmColor="gray"
        onConfirm={() =>
          onAction("preview", { ...(latestPayloadRef.current || {}), status: "draft" })
        }
        onClose={() => setConfirmPreview(false)}
      />

      <ConfirmModal
        open={confirmUpdate}
        title="Update this post?"
        message="This will overwrite the current version with your latest changes."
        confirmText="Update"
        confirmColor="indigo"
        onConfirm={() =>
          onAction("update", {
            ...(latestPayloadRef.current || {}),
            status: existingStatus || "published",
          })
        }
        onClose={() => setConfirmUpdate(false)}
      />

      <ConfirmModal
        open={confirmDelete}
        title="Delete this post?"
        message="This action cannot be undone."
        confirmText="Delete"
        confirmColor="red"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}
