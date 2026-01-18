import React, { memo } from "react";

// Fallback image if poster is missing
const DEFAULT_POSTER = "/images/default-poster.jpg";

const GameHeader = memo(({ title, description, poster }) => {
  // Safe fallback for missing props
  const imageUrl = poster || DEFAULT_POSTER;
  const displayDescription = description || "No description available.";

  return (
    <section
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white rounded-2xl shadow-xl mb-8 p-8 flex flex-col md:flex-row items-center justify-between gap-6"
      aria-labelledby="game-header-title"
    >
      <div>
        <h1
          id="game-header-title"
          className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2"
          aria-label={title || "Game Title"}
        >
          {title || "Untitled Game"}
        </h1>
        <p className="text-lg opacity-80">{displayDescription}</p>
      </div>
      <img
        src={imageUrl}
        alt={title || "Game Poster"}
        className="w-40 h-40 rounded-xl object-cover border-4 border-white shadow-2xl"
        loading="lazy"
      />
    </section>
  );
});

export default GameHeader;
