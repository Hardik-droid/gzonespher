import React, { useState, useEffect, useCallback } from "react";

/**
 * GamePostEditor Component
 * 
 * A comprehensive form editor for creating/editing game posts.
 * 
 * Props:
 * - existingPost: Object with gamepost data in editor format (from transformAPIToEditorPayload)
 * - onAction: Callback(action, payload) - called when user wants to save/publish/etc
 * - onDirtyChange: Callback(isDirty) - called when form dirty state changes
 * - onPayloadChange: Callback(payload) - called whenever payload changes (for live updates)
 */
export default function GamePostEditor({
  existingPost = null,
  onAction,
  onDirtyChange,
  onPayloadChange,
}) {
  // Initialize state from existingPost or defaults
  const [game, setGame] = useState(() => {
    if (existingPost) {
      return { ...existingPost };
    }
    return {
      title: "",
      poster: "",
      trailer: "",
      developer: "",
      publisher: "",
      releaseDate: "",
      platforms: [],
      genres: [],
      description: "",
      images: [],
      plot: "",
      gameplay: {
        mechanics: [],
        modes: [],
        controls: {},
      },
      requirements: {
        os: { min: "", rec: "" },
        cpu: { min: "", rec: "" },
        ram: { min: "", rec: "" },
        gpu: { min: "", rec: "" },
        storage: { min: "", rec: "" },
        directx: "",
      },
      reviews: {
        expert: [],
        user: [],
        aggregate: null,
      },
      dlcs: [],
      awards: [],
      achievements: [],
      similarGames: [],
    };
  });

  const [dirty, setDirty] = useState(false);

  // Update dirty state and notify parent
  const markDirty = useCallback(() => {
    if (!dirty) {
      setDirty(true);
      onDirtyChange?.(true);
    }
  }, [dirty, onDirtyChange]);

  // Notify parent of payload changes
  useEffect(() => {
    onPayloadChange?.(game);
  }, [game, onPayloadChange]);

  // Reset dirty when existingPost changes
  useEffect(() => {
    if (existingPost) {
      setGame({ ...existingPost });
      setDirty(false);
      onDirtyChange?.(false);
    }
  }, [existingPost, onDirtyChange]);

  const updateField = (path, value) => {
    setGame((prev) => {
      const newGame = { ...prev };
      const keys = path.split(".");
      let current = newGame;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      markDirty();
      return newGame;
    });
  };

  const updateArrayField = (path, index, value) => {
    setGame((prev) => {
      const newGame = { ...prev };
      const keys = path.split(".");
      let current = newGame;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      const arr = [...(current[keys[keys.length - 1]] || [])];
      arr[index] = value;
      current[keys[keys.length - 1]] = arr;
      markDirty();
      return newGame;
    });
  };

  const addArrayItem = (path, defaultValue) => {
    setGame((prev) => {
      const newGame = { ...prev };
      const keys = path.split(".");
      let current = newGame;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      const arr = [...(current[keys[keys.length - 1]] || [])];
      arr.push(defaultValue);
      current[keys[keys.length - 1]] = arr;
      markDirty();
      return newGame;
    });
  };

  const removeArrayItem = (path, index) => {
    setGame((prev) => {
      const newGame = { ...prev };
      const keys = path.split(".");
      let current = newGame;
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      const arr = [...(current[keys[keys.length - 1]] || [])];
      arr.splice(index, 1);
      current[keys[keys.length - 1]] = arr;
      markDirty();
      return newGame;
    });
  };

  return (
    <div className="space-y-6 p-4 bg-white rounded-lg border">
      {/* Basic Information */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Basic Information</h2>
        
        <div>
          <label className="block text-sm font-medium mb-1">Title *</label>
          <input
            type="text"
            value={game.title || ""}
            onChange={(e) => updateField("title", e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            placeholder="Game Title"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Poster URL</label>
            <input
              type="url"
              value={game.poster || ""}
              onChange={(e) => updateField("poster", e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="https://example.com/poster.jpg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Trailer URL</label>
            <input
              type="url"
              value={game.trailer || ""}
              onChange={(e) => updateField("trailer", e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Developer</label>
            <input
              type="text"
              value={game.developer || ""}
              onChange={(e) => updateField("developer", e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Publisher</label>
            <input
              type="text"
              value={game.publisher || ""}
              onChange={(e) => updateField("publisher", e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Release Date</label>
          <input
            type="date"
            value={game.releaseDate || ""}
            onChange={(e) => updateField("releaseDate", e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Platforms (comma-separated)</label>
          <input
            type="text"
            value={(game.platforms || []).join(", ")}
            onChange={(e) =>
              updateField(
                "platforms",
                e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            placeholder="PC, PlayStation, Xbox"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Genres (comma-separated)</label>
          <input
            type="text"
            value={(game.genres || []).join(", ")}
            onChange={(e) =>
              updateField(
                "genres",
                e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            placeholder="Action, Adventure, RPG"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Short Description</label>
          <textarea
            value={game.description || ""}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            rows="3"
            placeholder="Brief description of the game"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Storyline/Plot</label>
          <textarea
            value={game.plot || ""}
            onChange={(e) => updateField("plot", e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            rows="5"
            placeholder="Game storyline and plot"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Images (one URL per line)</label>
          <textarea
            value={(game.images || []).join("\n")}
            onChange={(e) =>
              updateField(
                "images",
                e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            rows="4"
            placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
          />
        </div>
      </section>

      {/* Gameplay */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Gameplay</h2>

        <div>
          <label className="block text-sm font-medium mb-1">Mechanics (one per line)</label>
          <textarea
            value={(game.gameplay?.mechanics || []).join("\n")}
            onChange={(e) =>
              updateField(
                "gameplay.mechanics",
                e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            rows="4"
            placeholder="Tactical combat&#10;Character progression"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Game Modes</label>
          {(game.gameplay?.modes || []).map((mode, idx) => (
            <div key={idx} className="flex gap-2 mb-2">
              <input
                type="text"
                value={mode.mode || ""}
                onChange={(e) =>
                  updateArrayField("gameplay.modes", idx, {
                    ...mode,
                    mode: e.target.value,
                  })
                }
                className="flex-1 px-3 py-2 border rounded-md"
                placeholder="Mode name"
              />
              <input
                type="text"
                value={mode.desc || ""}
                onChange={(e) =>
                  updateArrayField("gameplay.modes", idx, {
                    ...mode,
                    desc: e.target.value,
                  })
                }
                className="flex-1 px-3 py-2 border rounded-md"
                placeholder="Description"
              />
              <button
                onClick={() => removeArrayItem("gameplay.modes", idx)}
                className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={() => addArrayItem("gameplay.modes", { mode: "", desc: "" })}
            className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
          >
            + Add Mode
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Controls</label>
          <div className="space-y-2">
            {["movement", "combat", "abilities", "interface"].map((category) => (
              <div key={category}>
                <label className="block text-xs text-gray-600 mb-1 capitalize">
                  {category}
                </label>
                <input
                  type="text"
                  value={game.gameplay?.controls?.[category] || ""}
                  onChange={(e) => {
                    setGame((prev) => {
                      const newGame = { ...prev };
                      if (!newGame.gameplay) newGame.gameplay = {};
                      if (!newGame.gameplay.controls) newGame.gameplay.controls = {};
                      newGame.gameplay.controls[category] = e.target.value;
                      markDirty();
                      return newGame;
                    });
                  }}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder={`${category} controls (comma-separated)`}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* System Requirements */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">System Requirements</h2>

        {["os", "cpu", "ram", "gpu", "storage"].map((component) => (
          <div key={component} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 capitalize">
                {component} (Minimum)
              </label>
              <input
                type="text"
                value={game.requirements?.[component]?.min || ""}
                onChange={(e) => {
                  setGame((prev) => {
                    const newGame = { ...prev };
                    if (!newGame.requirements) newGame.requirements = {};
                    if (!newGame.requirements[component])
                      newGame.requirements[component] = {};
                    newGame.requirements[component].min = e.target.value;
                    markDirty();
                    return newGame;
                  });
                }}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 capitalize">
                {component} (Recommended)
              </label>
              <input
                type="text"
                value={game.requirements?.[component]?.rec || ""}
                onChange={(e) => {
                  setGame((prev) => {
                    const newGame = { ...prev };
                    if (!newGame.requirements) newGame.requirements = {};
                    if (!newGame.requirements[component])
                      newGame.requirements[component] = {};
                    newGame.requirements[component].rec = e.target.value;
                    markDirty();
                    return newGame;
                  });
                }}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium mb-1">DirectX Version</label>
          <input
            type="text"
            value={game.requirements?.directx || ""}
            onChange={(e) => updateField("requirements.directx", e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            placeholder="DirectX 11"
          />
        </div>
      </section>

      {/* Reviews */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Reviews</h2>

        <div>
          <label className="block text-sm font-medium mb-1">Aggregate Rating</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            value={game.reviews?.aggregate || ""}
            onChange={(e) =>
              updateField(
                "reviews.aggregate",
                e.target.value ? parseFloat(e.target.value) : null
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            placeholder="8.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Expert Reviews</label>
          {(game.reviews?.expert || []).map((review, idx) => (
            <div key={idx} className="border p-3 rounded-md mb-2 space-y-2">
              <input
                type="text"
                value={review.site || ""}
                onChange={(e) =>
                  updateArrayField("reviews.expert", idx, {
                    ...review,
                    site: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Review Site"
              />
              <textarea
                value={review.quote || ""}
                onChange={(e) =>
                  updateArrayField("reviews.expert", idx, {
                    ...review,
                    quote: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                rows="2"
                placeholder="Review quote"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={review.rating || ""}
                  onChange={(e) =>
                    updateArrayField("reviews.expert", idx, {
                      ...review,
                      rating: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="px-3 py-2 border rounded-md"
                  placeholder="Rating"
                />
                <input
                  type="number"
                  value={review.maxRating || ""}
                  onChange={(e) =>
                    updateArrayField("reviews.expert", idx, {
                      ...review,
                      maxRating: e.target.value ? parseFloat(e.target.value) : null,
                    })
                  }
                  className="px-3 py-2 border rounded-md"
                  placeholder="Max Rating"
                />
              </div>
              <button
                onClick={() => removeArrayItem("reviews.expert", idx)}
                className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              addArrayItem("reviews.expert", {
                site: "",
                quote: "",
                rating: null,
                maxRating: null,
              })
            }
            className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
          >
            + Add Expert Review
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">User Reviews</label>
          {(game.reviews?.user || []).map((review, idx) => (
            <div key={idx} className="border p-3 rounded-md mb-2 space-y-2">
              <input
                type="text"
                value={review.username || ""}
                onChange={(e) =>
                  updateArrayField("reviews.user", idx, {
                    ...review,
                    username: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Username"
              />
              <textarea
                value={review.comment || ""}
                onChange={(e) =>
                  updateArrayField("reviews.user", idx, {
                    ...review,
                    comment: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                rows="2"
                placeholder="Review comment"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={review.rating || ""}
                onChange={(e) =>
                  updateArrayField("reviews.user", idx, {
                    ...review,
                    rating: e.target.value ? parseFloat(e.target.value) : null,
                  })
                }
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Rating (0-5)"
              />
              <button
                onClick={() => removeArrayItem("reviews.user", idx)}
                className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              addArrayItem("reviews.user", {
                username: "",
                comment: "",
                rating: null,
              })
            }
            className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
          >
            + Add User Review
          </button>
        </div>
      </section>

      {/* DLCs */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">DLCs</h2>
        {(game.dlcs || []).map((dlc, idx) => (
          <div key={idx} className="border p-3 rounded-md space-y-2">
            <input
              type="text"
              value={dlc.title || ""}
              onChange={(e) =>
                updateArrayField("dlcs", idx, { ...dlc, title: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              placeholder="DLC Title"
            />
            <textarea
              value={dlc.desc || ""}
              onChange={(e) =>
                updateArrayField("dlcs", idx, { ...dlc, desc: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              rows="2"
              placeholder="Description"
            />
            <input
              type="url"
              value={dlc.image || ""}
              onChange={(e) =>
                updateArrayField("dlcs", idx, { ...dlc, image: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Image URL"
            />
            <button
              onClick={() => removeArrayItem("dlcs", idx)}
              className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          onClick={() => addArrayItem("dlcs", { title: "", desc: "", image: "" })}
          className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
        >
          + Add DLC
        </button>
      </section>

      {/* Awards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Awards</h2>
        {(game.awards || []).map((award, idx) => (
          <div key={idx} className="border p-3 rounded-md space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={award.year || ""}
                onChange={(e) =>
                  updateArrayField("awards", idx, {
                    ...award,
                    year: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                className="px-3 py-2 border rounded-md"
                placeholder="Year"
              />
              <input
                type="text"
                value={award.title || ""}
                onChange={(e) =>
                  updateArrayField("awards", idx, { ...award, title: e.target.value })
                }
                className="px-3 py-2 border rounded-md"
                placeholder="Award Title"
              />
            </div>
            <input
              type="text"
              value={award.org || ""}
              onChange={(e) =>
                updateArrayField("awards", idx, { ...award, org: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Organization"
            />
            <button
              onClick={() => removeArrayItem("awards", idx)}
              className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          onClick={() => addArrayItem("awards", { year: null, title: "", org: "" })}
          className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
        >
          + Add Award
        </button>
      </section>

      {/* Achievements */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Achievements</h2>
        {(game.achievements || []).map((ach, idx) => (
          <div key={idx} className="border p-3 rounded-md space-y-2">
            <input
              type="text"
              value={ach.title || ""}
              onChange={(e) =>
                updateArrayField("achievements", idx, { ...ach, title: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              placeholder="Achievement Title"
            />
            <textarea
              value={ach.desc || ""}
              onChange={(e) =>
                updateArrayField("achievements", idx, { ...ach, desc: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-md"
              rows="2"
              placeholder="Description"
            />
            <button
              onClick={() => removeArrayItem("achievements", idx)}
              className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          onClick={() => addArrayItem("achievements", { title: "", desc: "" })}
          className="px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
        >
          + Add Achievement
        </button>
      </section>

      {/* Similar Games */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">Similar Games</h2>
        <div>
          <label className="block text-sm font-medium mb-1">
            Similar Game Slugs (comma-separated)
          </label>
          <input
            type="text"
            value={(game.similarGames || []).join(", ")}
            onChange={(e) =>
              updateField(
                "similarGames",
                e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
              )
            }
            className="w-full px-3 py-2 border rounded-md"
            placeholder="game-slug-1, game-slug-2"
          />
        </div>
      </section>
    </div>
  );
}
