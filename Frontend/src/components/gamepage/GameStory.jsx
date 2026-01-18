import React, { memo } from "react";

// Default message if the plot is missing or empty
const DEFAULT_PLOT = "No storyline available for this game.";

const GameStory = memo(({ plot }) => {
  const storyContent = plot || DEFAULT_PLOT;

  return (
    <section
      className="bg-gradient-to-r from-gray-50 via-white to-gray-100 rounded-2xl shadow p-8"
      aria-labelledby="game-story-heading"
    >
      <h2
        id="game-story-heading"
        className="text-2xl font-bold mb-3 text-gray-900"
        aria-label="Game Storyline"
      >
        Storyline
      </h2>
      <p className="text-gray-700 text-base">
        {storyContent.length > 500 ? `${storyContent.substring(0, 500)}...` : storyContent}
      </p>
    </section>
  );
});

export default GameStory;
