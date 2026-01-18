import React, { memo } from "react";
// src/components/GameRequirements.jsx
function GameRequirements({ requirements = {} }) {
  const osMin = requirements?.os?.min ?? "—";
  const osRec = requirements?.os?.rec ?? "—";
  const cpuMin = requirements?.cpu?.min ?? "—";
  const cpuRec = requirements?.cpu?.rec ?? "—";
  const ramMin = requirements?.ram?.min ?? "—";
  const ramRec = requirements?.ram?.rec ?? "—";
  const gpuMin = requirements?.gpu?.min ?? "—";
  const gpuRec = requirements?.gpu?.rec ?? "—";
  const storageMin = requirements?.storage?.min ?? "—";
  const storageRec = requirements?.storage?.rec ?? "—";
  const dx = requirements?.directx ?? "—";

  const rows = [
    { label: "OS", min: osMin, rec: osRec },
    { label: "Processor", min: cpuMin, rec: cpuRec },
    { label: "Memory", min: ramMin, rec: ramRec },
    { label: "Graphics", min: gpuMin, rec: gpuRec },
    { label: "Storage", min: storageMin, rec: storageRec },
  ];

  return (
    <section className="bg-white rounded-2xl shadow p-8">
      <h2 className="text-2xl font-bold mb-3 text-gray-900">System Requirements</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-800">
              <th className="p-2 font-bold text-left">Component</th>
              <th className="p-2 font-bold text-left">Minimum</th>
              <th className="p-2 font-bold text-left">Recommended</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {rows.map((r) => (
              <tr key={r.label} className="border-t">
                <td className="p-2">{r.label}</td>
                <td className="p-2">{r.min}</td>
                <td className="p-2">{r.rec}</td>
              </tr>
            ))}
            <tr className="border-t">
              <td className="p-2">DirectX</td>
              <td className="p-2" colSpan={2}>
                {dx}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default memo(GameRequirements);
