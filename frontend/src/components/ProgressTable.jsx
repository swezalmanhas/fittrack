export default function ProgressTable({ progress }) {
  if (!progress?.length) {
    return <p className="text-sm text-slate-400">No progress logged yet.</p>;
  }

  // Show most recent first.
  const rows = [...progress].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="card overflow-x-auto">
      <table className="min-w-full divide-y divide-white/5 text-sm">
        <thead className="sticky top-0 bg-surface/95 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 backdrop-blur">
          <tr>
            <th className="px-5 py-3">Date</th>
            <th className="px-5 py-3">Weight (kg)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((r, i) => (
            <tr key={r.id} className={i % 2 === 1 ? 'bg-white/[0.02]' : ''}>
              <td className="px-5 py-3 text-slate-200">{new Date(r.date).toLocaleDateString()}</td>
              <td className="px-5 py-3 font-display text-lg tracking-wide text-accent">{r.weight}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
