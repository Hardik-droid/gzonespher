// src/components/gamepage/GameExpertReviews.jsx
import React, { useEffect, useMemo, useState, memo } from "react";

const API_BASE = import.meta?.env?.VITE_API_URL || "";

// Fetch utility functions
async function getJSON(path, opts = {}) {
  if (!API_BASE) throw new Error("API base not set");
  const res = await fetch(`${API_BASE}${path}`, { credentials: "include", ...opts });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

const GameExpertReviews = memo(({ slug, expert = [], aggregate }) => {
  const [fetched, setFetched] = useState(null);
  const [aggFetched, setAggFetched] = useState(null);
  const [loading, setLoading] = useState(!!slug && !!API_BASE);
  const [error, setError] = useState(null);

  // Fetch reviews and aggregate on component mount
  useEffect(() => {
    let cancelled = false;
    if (!slug || !API_BASE) {
      setFetched(null);
      setAggFetched(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const fetchReviews = async () => {
      try {
        // 1) Fetch reviews list
        const rows = await getJSON(`/api/games/${slug}/critic-reviews`);
        if (!cancelled) {
          const normalized = (Array.isArray(rows) ? rows : []).map((r) => ({
            site: r.site || r.critic_outlet || r.critic_name || "Critic",
            quote: r.quote || r.summary || "",
            rating: Number(r.rating ?? r.score ?? 0),
            maxRating: Number(r.max_rating ?? r.scale ?? 10),
            reviewsCount: r.reviews_count, // optional if your API provides
            desc: r.desc, // optional
          }));
          setFetched(normalized);
        }

        // 2) Fetch aggregate rating (optional endpoint)
        try {
          const agg = await getJSON(`/api/games/${slug}/critic-reviews/aggregate`);
          if (!cancelled && typeof agg?.avg === "number") setAggFetched(Number(agg.avg));
        } catch {
          // if no endpoint, compute here from normalized (to /10 scale)
          if (!cancelled) {
            const list = Array.isArray(rows) ? rows : [];
            if (list.length) {
              const nums = list.map((r) => {
                const rating = Number(r.rating ?? r.score ?? 0);
                const max = Number(r.max_rating ?? r.scale ?? 10) || 10;
                return (rating / max) * 10;
              });
              const avg10 = nums.reduce((a, b) => a + b, 0) / nums.length;
              setAggFetched(Number(avg10.toFixed(1)));
            } else {
              setAggFetched(null);
            }
          }
        }
      } catch (e) {
        if (!cancelled) {
          setError(e?.message || "Failed to load critic reviews");
          setFetched(null);
          setAggFetched(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Fallback to expert data if fetched reviews are not available
  const reviews = useMemo(() => fetched ?? expert, [fetched, expert]);

  // Use aggregate rating from fetched data or fallback to prop
  const agg = aggFetched ?? aggregate ?? null;

  // Render stars on a 1-5 scale (normalize to max rating)
  const renderStars = (rating, maxRating = 10) => {
    const normalized = maxRating === 10 ? rating / 2 : maxRating === 100 ? rating / 20 : rating;
    return (
      <span>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={i <= normalized ? "text-yellow-400" : "text-gray-300"}>
            ★
          </span>
        ))}
      </span>
    );
  };

  return (
    <section className="bg-gradient-to-br from-yellow-50 to-white rounded-2xl shadow p-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-2xl font-bold text-yellow-900">Expert Reviews</h2>
        {loading && <span className="text-xs text-gray-500">Loading…</span>}
        {!loading && error && <span className="text-xs text-red-500">Failed to load</span>}
      </div>

      <div className="flex flex-wrap gap-5">
        {reviews.map((r, i) => (
          <div
            key={i}
            className="rounded-xl border bg-white p-4 flex flex-col gap-2 shadow-sm w-72"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-gray-800">{r.site}</span>
              <span className="ml-auto flex items-center gap-1">
                {/* Render stars for 10-scale (like IGN); you can expand this if needed */}
                {renderStars(Number(r.rating), Number(r.maxRating) || 10)}
                <span className="text-xs text-gray-600">{`${r.rating}/${r.maxRating || 10}`}</span>
              </span>
            </div>
            {r.quote || r.desc ? (
              <blockquote className="italic text-gray-700">
                {r.quote ? `"${r.quote}"` : r.desc}
              </blockquote>
            ) : null}
            {typeof r.reviewsCount === "number" && (
              <div className="text-xs text-gray-500">Based on {r.reviewsCount} critic reviews</div>
            )}
          </div>
        ))}

        {/* Aggregate Rating */}
        {agg != null && (
          <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4 flex flex-col gap-2 shadow-sm w-72">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-yellow-900">Aggregate Rating</span>
              <span className="ml-auto flex items-center gap-1">
                {renderStars(Number(agg), 10)}
                <span className="text-xs text-gray-700">{agg}/10</span>
              </span>
            </div>
            <div className="italic text-gray-700">Overall expert consensus</div>
            <div className="mt-1 text-xs text-gray-400">
              Sources may include approved GZoneSphere critics
            </div>
          </div>
        )}

        {/* No reviews yet */}
        {!loading && !error && reviews.length === 0 && (
          <div className="text-gray-500 text-sm italic">No critic reviews yet.</div>
        )}
      </div>
    </section>
  );
});

export default GameExpertReviews;
