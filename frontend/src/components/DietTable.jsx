import { prettyEnum } from '../utils/format';

export default function DietTable({ dietPlan }) {
  if (!dietPlan?.length) {
    return <p className="text-sm text-slate-400">No diet plan yet — save your profile to generate one.</p>;
  }

  const byDay = {};
  for (const slot of dietPlan) {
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
            <th className="px-5 py-3">Meal</th>
            <th className="px-5 py-3">Food Item</th>
            <th className="px-5 py-3">Qty</th>
            <th className="px-5 py-3">Calories</th>
            <th className="px-5 py-3">Protein</th>
            <th className="px-5 py-3">Carbs</th>
            <th className="px-5 py-3">Fats</th>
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
                <td className="px-5 py-3 text-slate-200">{prettyEnum(slot.meal.mealType)}</td>
                <td className="px-5 py-3 text-slate-200">
                  <span className="inline-flex items-center gap-2">
                    <span
                      title={slot.meal.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                        slot.meal.isVegetarian ? 'bg-emerald-400' : 'bg-red-500'
                      }`}
                    />
                    {slot.meal.name}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-200">{slot.quantity}x</td>
                <td className="px-5 py-3 text-slate-200">{Math.round(slot.meal.calories * slot.quantity)}</td>
                <td className="px-5 py-3 text-slate-200">{Math.round(slot.meal.protein * slot.quantity)}g</td>
                <td className="px-5 py-3 text-slate-200">{Math.round(slot.meal.carbs * slot.quantity)}g</td>
                <td className="px-5 py-3 text-slate-200">{Math.round(slot.meal.fats * slot.quantity)}g</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  );
}
