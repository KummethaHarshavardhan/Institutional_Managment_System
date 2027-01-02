import { useState } from 'react';
import Loader from '../common/Loader';
import EmptyState from '../common/EmptyState';
import Pagination from './Pagination';

// columns: [{ key, label, render?(row) }]
export default function DataTable({ columns, rows, rowKey = '_id', loading, error, emptyTitle, emptyMessage, pageSize = 10 }) {
  const [page, setPage] = useState(1);

  if (loading) return <Loader label="Fetching records…" />;
  if (error) return <div className="inline-error" role="alert">{error}</div>;
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle || 'No records found'} message={emptyMessage} />;
  }

  const totalPages = Math.ceil(rows.length / pageSize);
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>{columns.map((col) => <th key={col.key}>{col.label}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((row, index) => (
              <tr key={row[rowKey] ?? index}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : row[col.key] ?? '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={current} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
