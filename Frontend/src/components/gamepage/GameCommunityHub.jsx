// src/components/gamepage/GameCommunityHub.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

/* ----------------------------- tiny api client ---------------------------- */
const API_BASE = import.meta?.env?.VITE_API_URL || "";

async function getJSON(path, opts = {}) {
  if (!API_BASE) return []; // offline / dev fallback
  const res = await fetch(`${API_BASE}${path}`, { credentials: "include", ...opts });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
async function postJSON(path, body, opts = {}) {
  return getJSON(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    body: JSON.stringify(body),
    ...opts,
  });
}
function toWS(base) {
  if (!base) return "";
  try {
    const u = new URL(base);
    u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    u.pathname = u.pathname.replace(/\/$/, "");
    return u.toString().replace(/\/$/, "");
  } catch {
    return base.replace(/^http/, "ws").replace(/\/$/, "");
  }
}

/* --------------------------------- helpers -------------------------------- */
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const MAX_CHAT_MESSAGES = 200;

/* -------------------------------- component -------------------------------- */
export default function GameCommunityHub({
  slug, // required for API/WS routes
  initialChatMessages = [],
  initialUserReviews = [],
  onNewUserReview, // optional callback
  onNewChatMessage, // optional callback
}) {
  /* ------------------------------- live chat ------------------------------- */
  const [chatMessages, setChatMessages] = useState(() =>
    (initialChatMessages || []).map((n) => ({
      user: n.user || n.username || "User",
      text: n.text || n.content || "",
      ts: n.ts || n.created_at || null,
    }))
  );
  const [chatInput, setChatInput] = useState("");
  const [chatUsername, setChatUsername] = useState(
    () => localStorage.getItem("gzs_chat_name") || "Guest"
  );
  const [chatLoading, setChatLoading] = useState(!!slug && !!API_BASE);
  const [chatError, setChatError] = useState(null);
  const [wsState, setWsState] = useState("idle"); // idle | connecting | open | closed
  const wsRef = useRef(null);
  const chatBoxRef = useRef(null);
  const bottomRef = useRef(null);

  // autoscroll to newest
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chatMessages.length]);

  // load recent chat history
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!slug) {
        setChatLoading(false);
        setChatError(null);
        return;
      }
      setChatLoading(true);
      setChatError(null);
      try {
        const rows = await getJSON(`/api/games/${slug}/chat?limit=50`);
        if (!cancelled && Array.isArray(rows)) {
          const normalized = rows.map((r) => ({
            user: r.username || r.user || "User",
            text: r.content || r.text || "",
            ts: r.created_at || r.ts || null,
          }));
          setChatMessages((prev) => {
            const merged = [...normalized, ...prev];
            return merged.slice(-MAX_CHAT_MESSAGES);
          });
        }
      } catch (e) {
        if (!cancelled) setChatError(e?.message || "Failed to load chat");
      } finally {
        if (!cancelled) setChatLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // persist nickname
  useEffect(() => {
    try {
      localStorage.setItem("gzs_chat_name", chatUsername || "Guest");
    } catch {}
  }, [chatUsername]);

  // websocket with exponential backoff reconnect
  useEffect(() => {
    if (!slug) return;
    let closed = false;
    let retries = 0;
    let timer = null;

    const connect = () => {
      if (closed) return;
      const base = toWS(API_BASE || window.location.origin);
      if (!base) return;

      try {
        setWsState("connecting");
        const ws = new WebSocket(`${base}/ws/games/${slug}`);
        wsRef.current = ws;

        ws.onopen = () => {
          retries = 0;
          setWsState("open");
        };

        ws.onmessage = (e) => {
          try {
            const msg = JSON.parse(e.data);
            const normalized = {
              user: msg.username || msg.user || "User",
              text: msg.content || msg.text || "",
              ts: msg.created_at || msg.ts || null,
            };
            setChatMessages((prev) => {
              const next = [...prev, normalized].slice(-MAX_CHAT_MESSAGES);
              return next;
            });
            onNewChatMessage?.(normalized);
          } catch {
            const normalized = { user: "User", text: String(e.data), ts: null };
            setChatMessages((prev) => [...prev, normalized].slice(-MAX_CHAT_MESSAGES));
            onNewChatMessage?.(normalized);
          }
        };

        ws.onclose = () => {
          setWsState("closed");
          wsRef.current = null;
          // backoff reconnect
          retries += 1;
          const wait = clamp(300 * 2 ** (retries - 1), 500, 8000);
          timer = window.setTimeout(connect, wait);
        };

        ws.onerror = () => {
          // will call onclose too
          try {
            ws.close();
          } catch {}
        };
      } catch {
        // schedule reconnect if construction failed
        retries += 1;
        const wait = clamp(300 * 2 ** (retries - 1), 500, 8000);
        timer = window.setTimeout(connect, wait);
      }
    };

    connect();
    return () => {
      closed = true;
      if (timer) window.clearTimeout(timer);
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {}
        wsRef.current = null;
      }
    };
  }, [slug]);

  const sendChat = async (e) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    const username = (chatUsername || "Guest").slice(0, 32);
    const localMsg = { user: username, text, ts: new Date().toISOString() };

    // optimistic render
    setChatMessages((prev) => [...prev, localMsg].slice(-MAX_CHAT_MESSAGES));
    setChatInput("");

    // try WS first
    try {
      if (wsRef.current && wsState === "open") {
        wsRef.current.send(JSON.stringify({ user: username, text }));
        return;
      }
    } catch {}

    // fallback HTTP
    try {
      await postJSON(`/api/games/${slug}/chat`, { username, content: text });
    } catch {
      // optionally show a toast; we keep optimistic
    }
  };

  /* ----------------------------- user reviews ----------------------------- */
  const normalizedInitialReviews = useMemo(
    () =>
      (initialUserReviews || []).map((r) => ({
        user: r.user || r.username || "Gamer",
        text: r.text || r.comment || "",
        rating: clamp(Number(r.rating ?? 0) || 0, 1, 10),
      })),
    [initialUserReviews]
  );

  const [userReviews, setUserReviews] = useState(normalizedInitialReviews);
  const [reviewInput, setReviewInput] = useState("");
  const [reviewUsername, setReviewUsername] = useState("Gamer");
  const [userRating, setUserRating] = useState(7); // 1–10

  const submitUserReview = async (e) => {
    e.preventDefault();
    const comment = reviewInput.trim();
    const username = (reviewUsername || "Gamer").slice(0, 32);
    if (!comment) return;

    const newReview = { user: username, text: comment, rating: userRating };
    setUserReviews((prev) => [newReview, ...prev]);
    setReviewInput("");

    try {
      await postJSON(`/api/games/${slug}/reviews`, {
        username,
        comment,
        rating: userRating, // server can normalize to /5 or /10
      });
      onNewUserReview?.(newReview);
    } catch {
      // keep optimistic, or roll back if you prefer
    }
  };

  /* -------------------------------- critics -------------------------------- */
  const [criticLoggedIn, setCriticLoggedIn] = useState(false);
  const [criticName, setCriticName] = useState("");
  const [criticRating, setCriticRating] = useState(7);
  const [criticRatings, setCriticRatings] = useState([]);

  const loginCritic = (e) => {
    e.preventDefault();
    if (criticName.trim()) setCriticLoggedIn(true);
  };

  const submitCriticRating = async (e) => {
    e.preventDefault();
    if (!criticLoggedIn || !criticName.trim() || criticRating <= 0) return;

    const entry = { critic: criticName.trim().slice(0, 48), rating: criticRating };
    setCriticRatings((prev) => [...prev, entry]);
    setCriticRating(7);

    try {
      await postJSON(`/api/games/${slug}/critic-reviews`, {
        site: entry.critic,
        rating: criticRating,
        max_rating: 10,
        quote: "",
      });
    } catch {
      // keep optimistic
    }
  };

  /* --------------------------------- render -------------------------------- */
  const wsBadge =
    wsState === "open" ? (
      <span className="ml-2 inline-flex items-center text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
        Live
      </span>
    ) : wsState === "connecting" ? (
      <span className="ml-2 inline-flex items-center text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded">
        Connecting…
      </span>
    ) : API_BASE ? (
      <span className="ml-2 inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
        Offline
      </span>
    ) : null;

  return (
    <section className="bg-white rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Community Hub</h2>

      {/* ------------------------------- Live Chat ------------------------------ */}
      <div className="mb-8">
        <h3 className="font-semibold text-indigo-700 mb-2 text-lg flex items-center">
          Live Chatroom {wsBadge}
        </h3>

        <div
          ref={chatBoxRef}
          className="border rounded-lg p-3 h-48 overflow-y-auto bg-gray-50 mb-2"
          id="chatbox"
          aria-live="polite"
          aria-busy={chatLoading}
        >
          {chatLoading && <div className="text-xs text-gray-500">Loading chat…</div>}
          {chatError && <div className="text-xs text-red-600">Failed to load chat</div>}

          {chatMessages.map((msg, idx) => (
            <div key={`${msg.ts || idx}-${idx}`} className="mb-1">
              <span className="font-semibold text-indigo-600 break-words">{msg.user}:</span>
              <span className="ml-2 break-words">{msg.text}</span>
            </div>
          ))}
          {chatMessages.length === 0 && !chatLoading && !chatError && (
            <div className="text-gray-400 text-sm">No messages yet. Say hi! 👋</div>
          )}
          <div ref={bottomRef} />
        </div>

        <form className="flex gap-2" onSubmit={sendChat}>
          <input
            className="border rounded px-2 py-1 flex-1"
            placeholder="Type message…"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            aria-label="Chat message"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-3 rounded hover:bg-indigo-700 disabled:opacity-50"
            disabled={!slug || (!API_BASE && wsState !== "open") || !chatInput.trim()}
          >
            Send
          </button>
        </form>

        <div className="mt-2 flex gap-2 items-center">
          <label className="text-xs text-gray-600" htmlFor="nickname">
            Nickname:
          </label>
          <input
            id="nickname"
            className="border rounded px-1 py-0.5 text-xs w-28"
            value={chatUsername}
            onChange={(e) => setChatUsername(e.target.value)}
            maxLength={32}
          />
        </div>
      </div>

      {/* --------------------------- User Review System -------------------------- */}
      <div className="mb-8">
        <h3 className="font-semibold text-indigo-700 mb-2 text-lg">Share Your Review</h3>

        <form onSubmit={submitUserReview} className="mb-2">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <input
              className="border rounded px-2 py-1 w-40"
              value={reviewUsername}
              placeholder="Your name"
              onChange={(e) => setReviewUsername(e.target.value)}
              aria-label="Review username"
              maxLength={48}
            />
            <label className="font-medium text-sm text-gray-700">Your Rating:</label>
            <input
              type="range"
              min={1}
              max={10}
              value={userRating}
              onChange={(e) => setUserRating(Number(e.target.value))}
              className="accent-indigo-600"
              aria-valuemin={1}
              aria-valuemax={10}
              aria-valuenow={userRating}
            />
            <span className="ml-1 text-xl select-none">
              {userRating <= 3 ? "😡" : userRating <= 6 ? "😐" : userRating <= 8 ? "😊" : "🤩"}
            </span>
            <span className="text-xs ml-1 text-gray-700">{userRating}/10</span>
          </div>

          <textarea
            rows={3}
            className="border rounded-lg w-full p-2 mb-2"
            placeholder="Write your review…"
            value={reviewInput}
            onChange={(e) => setReviewInput(e.target.value)}
            aria-label="Review text"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold disabled:opacity-50"
            disabled={!reviewInput.trim()}
          >
            Post Review
          </button>
        </form>

        <div className="max-h-40 overflow-y-auto border-l-4 border-indigo-200 pl-4">
          {userReviews.length === 0 ? (
            <div className="text-gray-400 text-sm">No reviews yet. Be the first!</div>
          ) : (
            userReviews.map((r, i) => (
              <div key={`${r.user}-${r.text}-${i}`} className="mb-3">
                <div className="font-semibold text-indigo-700">
                  {r.user} <span className="text-xs text-gray-500">rated {r.rating}/10</span>
                </div>
                <div className="text-gray-800 break-words">{r.text}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ------------------------------ Critic Area ----------------------------- */}
      <div>
        <h3 className="font-semibold text-pink-700 mb-2 text-lg">Critic Rating (Critics Only)</h3>

        {!criticLoggedIn ? (
          <form className="flex gap-2 items-center mb-2" onSubmit={loginCritic}>
            <input
              className="border rounded px-2 py-1 w-56"
              value={criticName}
              placeholder="Critic Name / Outlet"
              onChange={(e) => setCriticName(e.target.value)}
              aria-label="Critic name"
              maxLength={64}
            />
            <button type="submit" className="bg-pink-600 text-white px-3 rounded hover:bg-pink-700">
              Login as Critic
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-3 mb-3">
            <span className="text-pink-600 font-bold">{criticName}</span>
            <button
              className="bg-gray-100 text-xs px-2 rounded text-gray-600 border hover:bg-gray-200"
              onClick={() => setCriticLoggedIn(false)}
              type="button"
            >
              Logout
            </button>
          </div>
        )}

        {criticLoggedIn && (
          <form className="flex items-center gap-3 mb-3 flex-wrap" onSubmit={submitCriticRating}>
            <label className="font-medium text-sm text-gray-700">Your Critic Rating:</label>
            <input
              type="range"
              min={1}
              max={10}
              value={criticRating}
              onChange={(e) => setCriticRating(Number(e.target.value))}
              className="accent-pink-600"
              aria-valuemin={1}
              aria-valuemax={10}
              aria-valuenow={criticRating}
            />
            <span className="ml-1 text-xl">
              {criticRating <= 3
                ? "💔"
                : criticRating <= 6
                  ? "👍"
                  : criticRating <= 8
                    ? "🔥"
                    : "🏆"}
            </span>
            <span className="text-xs ml-1 text-gray-700">{criticRating}/10</span>
            <button
              type="submit"
              className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-1 rounded-lg font-semibold"
            >
              Submit
            </button>
          </form>
        )}

        <div>
          {criticRatings.length > 0 ? (
            <div>
              <div className="font-bold text-pink-600">Recent Critic Ratings:</div>
              <div className="flex gap-2 flex-wrap mt-1">
                {criticRatings.map((c, i) => (
                  <div
                    key={`${c.critic}-${c.rating}-${i}`}
                    className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-xs"
                  >
                    {c.critic}: {c.rating}/10
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-gray-400 text-sm">No critic ratings yet.</div>
          )}
        </div>
      </div>
    </section>
  );
}
