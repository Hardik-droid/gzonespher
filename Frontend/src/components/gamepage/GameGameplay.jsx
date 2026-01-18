// src/components/GameGameplay.jsx
import React, { memo } from "react";

/**
 * GameGameplay
 * - Safe against missing/partial "gameplay" objects
 * - Avoids crashes when arrays/fields are undefined
 * - Skips empty sections gracefully
 */
function GameGameplay({ gameplay = {} }) {
  const mechanics = Array.isArray(gameplay?.mechanics) ? gameplay.mechanics : [];
  const modes = Array.isArray(gameplay?.modes) ? gameplay.modes : [];
  const controls = gameplay?.controls ?? {};

  const hasMechanics = mechanics.length > 0;
  const hasModes = modes.length > 0;
  const hasAnyControls =
    controls.movement || controls.combat || controls.abilities || controls.interface;

  return (
    <section className="bg-white rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900">Gameplay</h2>

      {/* Core Mechanics */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Core Mechanics</h3>
        {hasMechanics ? (
          <ul className="list-disc pl-6 text-gray-700">
            {mechanics.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 italic">No mechanics listed.</p>
        )}
      </div>

      {/* Game Modes */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">Game Modes</h3>
        {hasModes ? (
          <div className="flex flex-wrap gap-4">
            {modes.map((m, i) => (
              <div
                key={`${m?.mode ?? "mode"}-${i}`}
                className="rounded-xl border bg-blue-50 px-6 py-3 shadow-sm flex-1 min-w-[180px]"
              >
                <div className="font-semibold text-blue-900">{m?.mode ?? "Mode"}</div>
                <div className="text-gray-600 text-sm">{m?.desc ?? "—"}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic">No modes available.</p>
        )}
      </div>

      {/* Controls */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Controls</h3>
        {hasAnyControls ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="font-semibold">Movement:</span>
              <div className="opacity-80">{controls.movement ?? "—"}</div>
            </div>
            <div>
              <span className="font-semibold">Combat:</span>
              <div className="opacity-80">{controls.combat ?? "—"}</div>
            </div>
            <div>
              <span className="font-semibold">Abilities:</span>
              <div className="opacity-80">{controls.abilities ?? "—"}</div>
            </div>
            <div>
              <span className="font-semibold">Interface:</span>
              <div className="opacity-80">{controls.interface ?? "—"}</div>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic">Control mapping not provided.</p>
        )}
      </div>
    </section>
  );
}

export default memo(GameGameplay);
