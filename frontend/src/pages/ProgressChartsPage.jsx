import { useQuery } from '@apollo/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { GET_BMI_HISTORY, GET_USER_DASHBOARD } from '../graphql/operations';

const ACCENT = '#c6ff00';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function ChartCard({ title, data, dataKey, unit }) {
  if (!data.length) {
    return (
      <div className="card p-6">
        <h3 className="heading mb-4 text-xl">{title}</h3>
        <p className="text-sm text-slate-400">Not enough data yet — keep logging to see a trend.</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="heading mb-4 text-xl">{title}</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: '#18181b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
              labelStyle={{ color: '#94a3b8' }}
              formatter={(value) => [`${value}${unit}`, title]}
            />
            <Line type="monotone" dataKey={dataKey} stroke={ACCENT} strokeWidth={2.5} dot={{ r: 3, fill: ACCENT }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function ProgressChartsPage() {
  const { data: bmiData, loading: bmiLoading, error: bmiError } = useQuery(GET_BMI_HISTORY);
  const { data: dashData, loading: dashLoading, error: dashError } = useQuery(GET_USER_DASHBOARD);

  const loading = bmiLoading || dashLoading;
  const error = bmiError || dashError;

  const bmiSeries = (bmiData?.getBmiHistory ?? [])
    .slice()
    .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))
    .map((r) => ({ label: formatDate(r.recordedAt), value: Number(r.bmiValue) }));

  const weightSeries = (dashData?.getUserDashboard?.progress ?? [])
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((r) => ({ label: formatDate(r.date), value: Number(r.weight) }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="kicker mb-1">Track it</p>
      <h1 className="heading mb-8 text-4xl">Progress Charts</h1>

      {loading && <p className="text-slate-400">Loading charts…</p>}
      {error && <p className="text-red-400">Failed to load progress data: {error.message}</p>}

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="BMI Over Time" data={bmiSeries} dataKey="value" unit="" />
          <ChartCard title="Weight Over Time" data={weightSeries} dataKey="value" unit=" kg" />
        </div>
      )}
    </div>
  );
}
