import React from "react";
export default function StatusBadge({ status }) {
  const map = {
    draft: "bg-gray-100 text-gray-700",
    scheduled: "bg-blue-50 text-blue-700",
    published: "bg-green-50 text-green-700",
  };
  return (
    <span className={`px-2 py-1 text-xs rounded ${map[status] || "bg-gray-100"}`}>{status}</span>
  );
}
