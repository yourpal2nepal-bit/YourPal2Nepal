type DataTableProps = {
  title: string;
  description: string;
  rows: Record<string, unknown>[];
  error?: string | null;
};

function formatValue(value: unknown) {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function DataTable({ title, description, rows, error }: DataTableProps) {
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <section className="card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Live Supabase Data</p>
          <h2>{title}</h2>
          <p className="muted">{description}</p>
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      {rows.length === 0 ? (
        <div className="empty-state">
          <p>No rows found yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td key={column}>{formatValue(row[column])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
