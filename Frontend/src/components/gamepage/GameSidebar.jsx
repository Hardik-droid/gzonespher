// src/components/GameSidebar.jsx
import React, { memo, useState } from "react";

function GameSidebar({
  poster,
  title = "Untitled Game",
  releaseDate,
  developer,
  publisher,
  platforms = [],
  gpu,
  genres = [],
}) {
  const [imgSrc, setImgSrc] = useState(poster || "/images/placeholder_game.jpg");

  const platformList = Array.isArray(platforms) ? platforms : [];
  const genreList = Array.isArray(genres) ? genres : [];

  const Section = ({ label, children }) =>
    children ? (
      <div>
        <span className="text-gray-400 font-semibold">{label}</span>
        <div className="text-gray-800 font-medium">{children}</div>
      </div>
    ) : null;

  return (
    <aside
      aria-labelledby="game-sidebar-heading"
      className="bg-gradient-to-br from-white via-[#f9fafb] to-[#f1f5f9] shadow-xl rounded-2xl p-7 mb-8
                 sticky top-8 flex flex-col gap-5 items-center border border-gray-200 transition-shadow duration-200 hover:shadow-2xl w-full"
    >
      <img
        src={imgSrc}
        alt={`${title} poster`}
        loading="lazy"
        onError={() => setImgSrc("/images/placeholder_game.jpg")}
        className="w-20 h-20 object-cover rounded-xl border-4 border-gray-100 shadow mb-2"
      />

      <h2
        id="game-sidebar-heading"
        className="font-bold text-xl text-gray-800 mb-3 tracking-wide text-center"
      >
        {title}
      </h2>

      <div className="w-full flex flex-col gap-3 text-sm">
        <Section label="Release">{releaseDate}</Section>
        <Section label="Developer">{developer}</Section>
        <Section label="Publisher">{publisher}</Section>

        {platformList.length > 0 && (
          <div>
            <span className="text-gray-400 font-semibold">Platforms</span>
            <div className="flex flex-wrap gap-1 mt-1 justify-center">
              {platformList.map((p) => (
                <span
                  key={p}
                  className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-semibold"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}

        <Section label="Graphics">{gpu}</Section>

        {genreList.length > 0 && (
          <div>
            <span className="text-gray-400 font-semibold">Genres</span>
            <div className="flex flex-wrap gap-1 mt-1 justify-center">
              {genreList.map((g, i) => (
                <span
                  key={`${g}-${i}`}
                  className="bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full text-xs font-bold"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default memo(GameSidebar);
