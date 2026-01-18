// src/components/gamepage/GameUserReviews.jsx
import React, { useEffect, useMemo, useState, memo } from "react";

const API_BASE = import.meta?.env?.VITE_API_URL || "";

async function getJSON(path, signal) {
  if (!API_BASE) throw new Error("API base not set");
  const res = await fetch(`${API_BASE}${path}`, { credentials: "include", signal });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Normalize any incoming rating to a 0–5 integer for stars
function toFiveStar(r) {
  const raw = Number(r?.rating ?? r?.score ?? 0);
  const max = Number(r?.maxRating ?? r?.scale) || (raw > 10 ? 100 : raw > 5 ? 10 : 5); // best guess when scale is absent
  if (!max || max <= 0) return 0;
  const five = Math.round((raw / max) * 5);
  return Math.min(5, Math.max(0, five));
}

function GameUserReviews({ slug, user = [] }) {
  const [fetched, setFetched] = useState(null);
  const [loading, setLoading] = useState(!!slug && !!API_BASE);
  const [error, setError] = useState(null);

  // fetch from backend when slug is provided
  useEffect(() => {
    const canFetch = !!slug && !!API_BASE;
    const ctl = new AbortController();

    if (!canFetch) {
      setLoading(false);
      setFetched(null);
      setError(null);
      return () => ctl.abort();
    }

    setLoading(true);
    setError(null);

    getJSON(`/api/games/${slug}/reviews?status=approved&limit=50`, ctl.signal)
      .then((rows) => setFetched(Array.isArray(rows) ? rows : []))
      .catch((e) => {
        if (e.name === "AbortError") return;
        setError(e?.message || "Failed to load reviews");
        setFetched(null);
      })
      .finally(() => setLoading(false));

    return () => ctl.abort();
  }, [slug]);

  // choose data source: fetched (if present) else prop `user`
  const reviews = useMemo(() => {
    const src = fetched ?? user ?? [];
    return src.map((r) => ({
      username: r.username ?? r.user ?? "User",
      comment: r.comment ?? r.text ?? "",
      rating: toFiveStar(r),
    }));
  }, [fetched, user]);

  const aggregate = useMemo(() => {
    if (!reviews.length) return null;
    const avg =
      reviews.reduce((s, r) => s + (Number.isFinite(r.rating) ? r.rating : 0), 0) / reviews.length;
    return avg.toFixed(1);
  }, [reviews]);

  const renderStars = (rating) => {
    const r = Math.round(Number(rating) || 0);
    return (
      <span aria-label={`${r} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= r ? "text-yellow-400" : "text-gray-300"}>
            ★
          </span>
        ))}
      </span>
    );
  };

  return (
    <section className="bg-white rounded-2xl shadow p-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-2xl font-bold text-gray-900">User Reviews</h2>
        <span className="text-xs" aria-live="polite">
          {loading ? (
            <span className="text-gray-500">Loading…</span>
          ) : error ? (
            <span className="text-red-500">Failed to load</span>
          ) : null}
        </span>
      </div>

      <div className="flex flex-wrap gap-5 mb-4">
        {!loading && reviews.length === 0 && !error && (
          <div className="text-gray-400 text-sm italic">
            No featured reviews yet. Your review could be the first one highlighted here!
          </div>
        )}

        {reviews.map((r, i) => (
          <div
            key={`${r.username}-${i}`}
            className="rounded-xl border bg-gray-50 p-4 flex flex-col gap-2 shadow-sm w-64"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-gray-800 truncate">{r.username}</span>
              <span className="ml-auto flex items-center gap-1">
                {renderStars(r.rating)}
                <span className="text-xs text-gray-600">{r.rating}/5</span>
              </span>
            </div>
            {r.comment && <div className="text-gray-700">"{r.comment}"</div>}
          </div>
        ))}
      </div>

      <div className="mt-2">
        <h3 className="font-semibold mb-1">Overall Rating</h3>
        <div className="flex items-center gap-2">
          {aggregate && renderStars(Math.round(aggregate))}
          <span className="font-bold text-gray-900 text-lg">{aggregate || "0.0"}/5</span>
          {reviews.length > 0 && (
            <span className="text-xs text-gray-500">
              ({reviews.length} review{reviews.length > 1 ? "s" : ""})
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export default memo(GameUserReviews);
