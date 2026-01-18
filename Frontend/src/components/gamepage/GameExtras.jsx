import React, { memo } from "react";

const GameExtras = memo(({ dlcs = [], awards = [], achievements = [] }) => {
  const hasDLCs = dlcs.length > 0;
  const hasAwards = awards.length > 0;
  const hasAchievements = achievements.length > 0;

  if (!hasDLCs && !hasAwards && !hasAchievements) return null;

  return (
    <section className="bg-gradient-to-br from-purple-50 to-white rounded-2xl shadow p-8">
      <h2
        className="text-2xl font-bold mb-4 text-purple-900"
        aria-label="Additional Content Section"
      >
        Additional Content
      </h2>

      {/* --- DLCs Subsection --- */}
      {hasDLCs && (
        <div className="mb-8">
          <h3 className="font-semibold text-lg text-purple-800 mb-2" aria-label="DLCs & Expansions">
            DLCs & Expansions
          </h3>
          <div className="grid md:grid-cols-3 gap-5">
            {dlcs.map((dlc, i) => (
              <div
                key={i}
                className="rounded-xl border bg-white p-5 shadow flex flex-col items-center"
              >
                <img
                  src={dlc.image || "/images/default-dlc.jpg"} // Fallback image if not provided
                  alt={dlc.title || "DLC Image"}
                  className="w-24 h-24 rounded-lg object-cover mb-2"
                />
                <span className="font-semibold text-gray-700">{dlc.title || "Unknown Title"}</span>
                <p className="text-gray-500 text-sm">{dlc.desc || "No description available"}</p>
                {dlc.link && (
                  <a
                    href={dlc.link}
                    className="text-purple-700 underline text-sm mt-1"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Learn More
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- Awards & Achievements Subsection --- */}
      {(hasAwards || hasAchievements) && (
        <div>
          {hasAwards && (
            <div className="mb-6">
              <h3
                className="font-semibold text-lg text-yellow-700 mb-2"
                aria-label="Awards Section"
              >
                Awards
              </h3>
              <ul className="list-disc pl-5">
                {awards.map((award, i) => (
                  <li key={i}>
                    <span className="font-bold">{award.title}</span>
                    {award.org && <span className="ml-1 text-gray-700">({award.org})</span>}
                    {award.year && <span className="ml-1 text-gray-500">[{award.year}]</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hasAchievements && (
            <div>
              <h3
                className="font-semibold text-lg text-green-700 mb-2"
                aria-label="Achievements Section"
              >
                Achievements
              </h3>
              <ul className="list-disc pl-5">
                {achievements.map((ach, i) => (
                  <li key={i}>
                    <span className="font-bold">{ach.title}</span>
                    {ach.desc && <span className="ml-2 text-gray-600">{ach.desc}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
});

export default GameExtras;
