import { useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { GET_USER_DASHBOARD } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import StatCards from '../components/StatCards';
import WorkoutTable from '../components/WorkoutTable';
import DietTable from '../components/DietTable';
import ProgressTable from '../components/ProgressTable';
import LogProgressForm from '../components/LogProgressForm';

function Section({ kicker, title, children }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        {kicker && <p className="kicker mb-1">{kicker}</p>}
        <h2 className="heading text-2xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useQuery(GET_USER_DASHBOARD);

  if (loading) return <p className="mx-auto max-w-6xl px-4 py-16 text-slate-400 sm:px-6">Loading dashboard…</p>;
  if (error)
    return (
      <p className="mx-auto max-w-6xl px-4 py-16 text-red-400 sm:px-6">
        Failed to load dashboard: {error.message}
      </p>
    );

  const dashboard = data.getUserDashboard;

  if (!dashboard.metrics) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="card p-8 text-slate-300">
          <p className="heading mb-2 text-2xl">Set up your profile</p>
          <p className="mb-5 text-slate-400">
            We need a few details before we can generate your workout split and diet plan.
          </p>
          <Link to="/profile" className="btn-primary inline-block">
            Set up profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker mb-1">Dashboard</p>
          <h1 className="heading text-4xl">Hey, {user?.name?.split(' ')[0] || 'there'}</h1>
        </div>
        <Link to="/profile" className="btn-ghost">
          Update profile & regenerate plans
        </Link>
      </div>

      <StatCards
        latestBmi={dashboard.latestBmi}
        bmr={dashboard.bmr}
        tdee={dashboard.tdee}
        targetCalories={dashboard.targetCalories}
        macros={dashboard.macros}
      />

      <Section kicker="This week" title="Workout Schedule">
        <WorkoutTable workoutPlan={dashboard.workoutPlan} />
      </Section>

      <Section kicker="This week" title="Diet Plan">
        <DietTable dietPlan={dashboard.dietPlan} />
      </Section>

      <Section kicker="Track it" title="Progress">
        <LogProgressForm onLogged={refetch} />
        <ProgressTable progress={dashboard.progress} />
      </Section>
    </div>
  );
}
