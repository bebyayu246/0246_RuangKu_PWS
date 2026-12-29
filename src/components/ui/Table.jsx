import Loading from '../common/Loading';
import EmptyState from '../common/EmptyState';

export default function Table({
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'Belum ada data',
  emptyDescription = 'Data yang Anda cari belum tersedia saat ini.',
  keyField = 'id',
}) {
  if (loading) {
    return <Loading text="Memuat data tabel..." className="py-10" />;
  }

  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-gray-100">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#FFF1F2]/70 border-b border-red-100">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#991B1B] whitespace-nowrap ${
                  col.headerClassName || ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {data.map((row, rowIndex) => (
            <tr
              key={row[keyField] ?? rowIndex}
              className="hover:bg-[#FFF1F2]/40 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-sm text-[#1F2937] ${
                    col.cellClassName || ''
                  }`}
                >
                  {col.render ? col.render(row, rowIndex) : row[col.key] ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
