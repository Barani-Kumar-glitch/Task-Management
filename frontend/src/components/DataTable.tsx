import React from 'react';

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
}

export function DataTable<T extends { id: number | string }>({
  columns,
  data,
  loading = false,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-darkcard rounded-xl border border-gray-200 dark:border-darkborder p-8 text-center text-gray-500">
        Loading items...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-darkcard rounded-xl border border-gray-200 dark:border-darkborder p-8 text-center text-gray-500">
        No records found.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-darkcard rounded-xl border border-gray-200 dark:border-darkborder overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
          <thead className="bg-gray-50 dark:bg-darkbg text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-darkborder">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-6 py-3.5">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-darkborder">
            {data.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-gray-50/50 dark:hover:bg-darkbg/50 transition"
              >
                {columns.map((col, idx) => (
                  <td key={idx} className="px-6 py-4 font-medium">
                    {col.accessor(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
