// src/admin/modules/gameposts/pages/Preview.jsx
import React from "react";
import { useParams } from "react-router-dom";
import GamePage from "@/pages/gamepost.jsx"; // ✅ correct file name & case
import svc from "@/admin/modules/gameposts/service/gameposts.service.js"; // API-backed service

export default function Preview() {
  const { id } = useParams();

  const [device, setDevice] = React.useState("desktop");
  const [showDraft, setShowDraft] = React.useState(true);
  const [reloadTick, setReloadTick] = React.useState(0);
  const [dark, setDark] = React.useState(false);

  const [record, setRecord] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [err, setErr] = React.useState(null);

  React.useEffect(() => {
    if (!id) {
      setErr("Missing ID parameter");
      setLoading(false);
      return;
    }

    let mounted = true;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setErr(null);

        // Get by ID from API
        let found = null;
        try {
          found = await svc.get(id);
        } catch (fetchErr) {
          console.error("Error fetching post:", fetchErr);
          throw fetchErr;
        }

        if (!cancelled && mounted) {
          setRecord(found || null);
          if (!found && showDraft) {
            setErr("No saved draft found for this ID");
          }
        }
      } catch (e) {
        if (!cancelled && mounted) {
          const errorMsg = e?.message || "Failed to load draft";
          setErr(errorMsg);
          console.error("Preview load error:", e);
        }
      } finally {
        if (!cancelled && mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      cancelled = true;
    };
  }, [id, reloadTick, showDraft]);

  if (!id) {
    return (
      <div className="p-6 rounded border bg-white text-slate-600">
        Missing <code className="px-1 rounded bg-slate-100">ID</code> in route.
      </div>
    );
  }

  const widths = {
    mobile: 375,
    tablet: 768,
    laptop: 1024,
    desktop: 1280,
    full: "100%",
  };
  const frameWidth = widths[device] ?? 1280;

  const search = showDraft ? "?preview=1" : "";
  // Use ID or record title for preview path
  const previewSlug = record?.slug || record?.title?.toLowerCase().replace(/\s+/g, "-") || id;
  const initialPath = `/games/${previewSlug}${search}`;
  const frameKey = `${id}|${device}|${showDraft ? "p1" : "p0"}|${reloadTick}|${dark ? "dark" : "light"}`;

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="bg-white border rounded-xl shadow-sm px-3 sm:px-4 py-3 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-sm text-slate-500">
            Previewing: <span className="font-medium text-slate-700">{record?.title || `Post ${id}`}</span>
          </div>

          {record?.status && (
            <>
              <span className="hidden sm:inline text-slate-300">•</span>
              <span className="text-xs rounded-full px-2 py-0.5 bg-slate-100 text-slate-700">
                {record.status}
              </span>
            </>
          )}

          <span className="hidden sm:inline text-slate-300">•</span>

          <label className="text-sm text-slate-600 flex items-center gap-2">
            Device:
            <select
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="border rounded-md px-2 py-1.5 text-sm"
            >
              <option value="mobile">Mobile (375)</option>
              <option value="tablet">Tablet (768)</option>
              <option value="laptop">Laptop (1024)</option>
              <option value="desktop">Desktop (1280)</option>
              <option value="full">Full width</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 flex items-center gap-2">
            <input
              type="checkbox"
              className="align-middle"
              checked={showDraft}
              onChange={(e) => setShowDraft(e.target.checked)}
            />
            Show drafts/scheduled
          </label>

          <label className="text-sm text-slate-600 flex items-center gap-2">
            <input
              type="checkbox"
              className="align-middle"
              checked={dark}
              onChange={(e) => setDark(e.target.checked)}
            />
            Dark frame
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setReloadTick((n) => n + 1)}
            className="px-3 py-1.5 rounded-md border text-sm hover:bg-slate-50"
            title="Hard reload preview"
          >
            ⟳ Reload
          </button>
          <a
            href={initialPath}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"
          >
            Open route
          </a>
        </div>
      </div>

      {/* Info banner */}
      {(loading || err || (!record && showDraft)) && (
        <div
          className={`text-sm rounded-lg px-3 py-2 border ${
            loading
              ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300"
              : err
              ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300"
              : "bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400"
          }`}
        >
          {loading && "Loading draft…"}
          {err && (
            <div className="flex items-center justify-between">
              <span>Error: {err}</span>
              <button
                onClick={() => setReloadTick((n) => n + 1)}
                className="ml-3 text-xs underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}
          {!loading && !err && !record && showDraft && "No saved draft found for this ID. Rendering seed/public fallback below."}
        </div>
      )}

      {/* Frame */}
      <div className={`rounded-xl border ${dark ? "bg-slate-900" : "bg-white"} p-3`}>
        <div className="flex justify-center">
          <div
            key={frameKey}
            className="rounded-lg border shadow-inner overflow-hidden"
            style={{ width: frameWidth, maxWidth: "100%" }}
          >
            <div
              className={`px-3 py-2 text-xs ${
                dark ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-600"
              } border-b`}
            >
              {initialPath}
            </div>

              {/* Direct render, no nested Router */}
            <div className={`${dark ? "dark" : ""} p-3`}>
              <GamePage
                slug={previewSlug}
                preview={showDraft}
                injectedData={record || null}  // API returns flat structure
                disableLive                                      // ✅ silence WS in preview
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
