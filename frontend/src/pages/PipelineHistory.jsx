export default function PipelineHistory() {
  const rows = [
    { date: '2026-03-24', cells: 120, model: 'mock-v1', status: 'completed' },
    { date: '2026-03-23', cells: 95, model: 'mock-v1', status: 'completed' },
  ]

  return (
    <main className="page">
      <h2 className="page-title">Pipeline History (Mock)</h2>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Date</th><th>Cells</th><th>Model</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx}><td>{r.date}</td><td>{r.cells}</td><td>{r.model}</td><td>{r.status}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
