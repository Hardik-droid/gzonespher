import React, { memo } from "react";
import { Link } from "react-router-dom";

// Fallback image if poster is missing
const DEFAULT_POSTER = "/images/default-poster.jpg";

const GameSimilar = memo(({ similarGames = [], gameData = {} }) => {
  if (!similarGames.length) return null;

  return (
    <section className="bg-gradient-to-tr from-gray-100 via-white to-gray-200 rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900" aria-label="More Games Like This">
        More Games Like This
      </h2>
      <div className="flex gap-6 overflow-x-auto pb-3">
        {similarGames.map((gameId) => {
          const sim = gameData[gameId];
          if (!sim) return null;

          const posterUrl = sim.poster || DEFAULT_POSTER;
          const gameTitle = sim.title || "Untitled Game";

          return (
            <div
              key={gameId}
              className="flex flex-col items-center min-w-[180px] max-w-[200px] bg-white border rounded-xl shadow p-4"
            >
              <img
                src={posterUrl}
                alt={gameTitle}
                className="w-32 h-32 object-cover rounded-md mb-2"
                loading="lazy"
              />
              <div className="font-bold text-gray-800 mb-1" aria-label={gameTitle}>
                {gameTitle}
              </div>
              {/* Use Link if routing is enabled */}
              {sim.url ? (
                <Link
                  to={sim.url}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-4 py-1 mt-1 text-sm"
                  aria-label={`View ${gameTitle}`}
                >
                  View
                </Link>
              ) : (
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-4 py-1 mt-1 text-sm"
                  aria-label={`View details of ${gameTitle}`}
                >
                  View
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
});

export default GameSimilar;
