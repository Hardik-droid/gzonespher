import React, { memo } from "react";

// Merged: supports either `game.title` (from your inline section) or `gameTitle` prop.
const GameCommunityLinks = memo(
  ({
    platformLinks = [],
    gameLinks = [],
    game, // optional: can pass a full game object
    gameTitle, // optional: or just a string
  }) => {
    const title = (game && game.title) || gameTitle || "Game";

    return (
      <section className="bg-gradient-to-r from-blue-50 via-white to-blue-100 rounded-2xl shadow p-8">
        <h2 className="text-2xl font-bold mb-6 text-blue-900" aria-label="Community Hub Section">
          Join the Community
        </h2>
        <p className="text-gray-700 mb-8">
          Connect globally with GZoneSphere or dive into the official &amp; fan communities for this
          game.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* GZoneSphere Platform Community */}
          <div>
            <h3
              className="text-lg font-bold text-blue-700 mb-4 flex items-center gap-2"
              aria-label="GZoneSphere Community"
            >
              <svg width="20" height="20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="9" stroke="#3b82f6" strokeWidth="2" />
                <path
                  d="M5 10l3 3 7-7"
                  stroke="#3b82f6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              GZoneSphere Community
            </h3>

            <div className="flex flex-wrap gap-3">
              {platformLinks.length > 0 ? (
                platformLinks.map((l, i) => (
                  <a
                    key={i}
                    href={l.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-blue-200 hover:bg-blue-300 text-blue-900 font-semibold px-4 py-2 rounded-full shadow-sm transition-all"
                    aria-label={l.label}
                  >
                    {l.icon && <img src={l.icon} alt={l.label} className="w-5 h-5" />}
                    <span className="text-sm">{l.label}</span>
                  </a>
                ))
              ) : (
                <div className="text-gray-500">No platform community links available.</div>
              )}
            </div>
          </div>

          {/* Game-Specific Community */}
          <div>
            <h3
              className="text-lg font-bold text-indigo-700 mb-4 flex items-center gap-2"
              aria-label={`${title} Community`}
            >
              <svg width="20" height="20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="9" stroke="#6366f1" strokeWidth="2" />
                <path
                  d="M5 10l3 3 7-7"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {title} Community
            </h3>

            <div className="flex flex-wrap gap-3">
              {gameLinks.length > 0 ? (
                gameLinks.map((l, i) => (
                  <a
                    key={i}
                    href={l.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-indigo-200 hover:bg-indigo-300 text-indigo-900 font-semibold px-4 py-2 rounded-full shadow-sm transition-all"
                    aria-label={l.label}
                  >
                    {l.icon && <img src={l.icon} alt={l.label} className="w-5 h-5" />}
                    <span className="text-sm">{l.label}</span>
                  </a>
                ))
              ) : (
                <div className="text-gray-500">No game-specific community links available.</div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
);

export default GameCommunityLinks;
