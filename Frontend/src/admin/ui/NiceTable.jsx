// ---------------------------
// src/admin/core/ui/NiceTable.jsx
// ---------------------------
import React from "react";

const TableHeader = React.memo(({ columns, sortKey, sortDir, onSort }) => (
  <thead>
    <tr className="bg-gray-50 text-gray-600 uppercase text-xs dark:bg-slate-800 dark:text-slate-300">
      {columns.map((col) => (
        <th
          key={col.key}
          scope="col"
          className={`px-4 py-3 border text-left font-medium ${
            col.sortable ? "cursor-pointer select-none hover:bg-gray-100 dark:hover:bg-slate-700" : ""
          }`}
          onClick={() => col.sortable && onSort?.(col.key)}
          onKeyDown={(e) => {
            if (col.sortable && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onSort?.(col.key);
            }
          }}
          tabIndex={col.sortable ? 0 : -1}
        >
          {col.label}
          {col.sortable && (
            <span className="ml-1 text-slate-400" aria-label={sortKey === col.key ? `Sorted ${sortDir}` : "Sortable"}>
              {sortKey !== col.key ? "↕" : sortDir === "asc" ? "▲" : "▼"}
            </span>
          )}
        </th>
      ))}
    </tr>
  </thead>
));
TableHeader.displayName = "TableHeader";

const TableRow = React.memo(({ row, columns, index }) => (
  <tr key={row.id || index} className="hover:bg-gray-50 dark:hover:bg-slate-800 transition">
    {columns.map((col) => (
      <td key={col.key} className="px-4 py-3 border dark:border-slate-700">
        {col.render ? col.render(row) : row[col.key] ?? "—"}
      </td>
    ))}
  </tr>
));
TableRow.displayName = "TableRow";

export default function NiceTable({
  columns,
  data,
  loading = false,
  emptyMessage = "No records found.",
  sortKey,
  sortDir,
  onSort,
}) {
  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded border bg-white dark:bg-slate-900 shadow">
        <table className="w-full border-collapse text-sm">
          <TableHeader columns={columns} sortKey={sortKey} sortDir={sortDir} onSort={onSort} />

          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
            {/* Loading skeletons */}
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <div className="h-4 w-24 bg-gray-200 dark:bg-slate-700 rounded" />
                    </td>
                  ))}
                </tr>
              ))}

            {/* Empty state */}
            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-16 text-center text-gray-500 dark:text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}

            {/* Rows */}
            {!loading && data.map((row, i) => <TableRow key={row.id || i} row={row} columns={columns} index={i} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
