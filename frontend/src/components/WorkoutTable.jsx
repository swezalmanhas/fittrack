import { prettyEnum } from '../utils/format';

export default function WorkoutTable({ workoutPlan }) {
  if (!workoutPlan?.length) {
    return <p className="text-sm text-slate-400">No workout plan yet — save your profile to generate one.</p>;
  }

  const byDay = {};
  for (const slot of workoutPlan) {
    byDay[slot.day] = byDay[slot.day] || [];
    byDay[slot.day].push(slot);
  }
  const days = Object.keys(byDay).sort((a, b) => Number(a) - Number(b));

  return (
    <div className="card overflow-x-auto">
      <table className="min-w-full divide-y divide-white/5 text-sm">
        <thead className="sticky top-0 bg-surface/95 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 backdrop-blur">
          <tr>
            <th className="px-5 py-3">Day</th>
            <th className="px-5 py-3">Muscle Group</th>
            <th className="px-5 py-3">Exercise</th>
            <th className="px-5 py-3">Sets</th>
            <th className="px-5 py-3">Reps</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {days.map((day, dayIdx) =>
            byDay[day].map((slot, i) => (
              <tr key={slot.id} className={dayIdx % 2 === 1 ? 'bg-white/[0.02]' : ''}>
                {i === 0 && (
                  <td className="px-5 py-3 font-display text-lg tracking-wide text-accent" rowSpan={byDay[day].length}>
                    Day {day}
                  </td>
                )}
                <td className="px-5 py-3 text-slate-200">{prettyEnum(slot.muscleGroup)}</td>
                <td className="px-5 py-3 text-slate-200">{slot.exercise.name}</td>
                <td className="px-5 py-3 text-slate-200">{slot.sets}</td>
                <td className="px-5 py-3 text-slate-200">{slot.reps}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}
