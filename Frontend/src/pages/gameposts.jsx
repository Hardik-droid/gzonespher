import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// Gameposts Page Component - lists published gameposts (Instagram-style grid)
const Gameposts = () => {
  const [gameposts, setGameposts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGameposts = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
        const cleanApiUrl = apiUrl.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
        const response = await fetch(`${cleanApiUrl}/api/v1/gameposts/public?limit=100`);

        // 304 Not Modified – keep existing gameposts, don't clear state
        if (response.status === 304) {
          return;
        }

        if (response.ok) {
          const data = await response.json();
          setGameposts(data.items || []);
        } else {
          console.warn("Failed to fetch gameposts:", response.status);
          setGameposts([]);
        }
      } catch (err) {
        console.error("Error fetching gameposts:", err);
        setError("Failed to load gameposts");
        setGameposts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGameposts();
  }, []);

  return (
    <div className="gameposts-page font-sans m-0 p-0 box-border bg-white min-h-screen">
      {/* Header */}
      <section className="py-8 px-4 border-b border-gray-200 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Published Gameposts</h1>
          <p className="mt-2 text-sm md:text-base text-gray-600">
            Browse all published games from the admin panel.
          </p>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <section className="py-16 px-5 bg-white text-center">
          <p className="text-gray-600">Loading gameposts...</p>
        </section>
      )}

      {/* Error */}
      {error && !loading && (
        <section className="py-16 px-5 bg-white text-center">
          <p className="text-red-600">{error}</p>
        </section>
      )}

      {/* Empty state */}
      {!loading && !error && gameposts.length === 0 && (
        <section className="py-16 px-5 bg-white text-center">
          <p className="text-gray-600">No published gameposts yet.</p>
        </section>
      )}

      {/* Instagram-style Grid */}
      {gameposts.length > 0 && (
        <section className="py-8 px-4 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
              {gameposts.map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  className="group relative aspect-square bg-gray-100 rounded-lg overflow-hidden hover:opacity-90 transition-opacity duration-200"
                >
                  {/* Image */}
                  <div className="absolute inset-0">
                    {game.poster_url || game.cover_image_url ? (
                      <img
                        src={game.poster_url || game.cover_image_url}
                        alt={game.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.src = "/images/game_wall.jpg";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white text-lg font-bold">
                        {game.title?.charAt(0)?.toUpperCase() || "G"}
                      </div>
                    )}
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-center px-2">
                      <p className="font-semibold text-sm mb-1 line-clamp-1">{game.title}</p>
                      {game.genres && game.genres.length > 0 && (
                        <p className="text-xs text-gray-200 line-clamp-1">
                          {game.genres.slice(0, 2).join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Gameposts;

