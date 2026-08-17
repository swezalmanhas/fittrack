import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_MEALS } from '../graphql/operations';
import { prettyEnum } from '../utils/format';

const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];
const DIET_FILTERS = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Vegetarian only' },
  { value: 'false', label: 'Non-Vegetarian only' },
];

export default function MealLibraryPage() {
  const [mealType, setMealType] = useState('');
  const [dietFilter, setDietFilter] = useState('');
  const [maxCalories, setMaxCalories] = useState('');

  const filter = {
    ...(mealType && { mealType }),
    ...(dietFilter !== '' && { isVegetarian: dietFilter === 'true' }),
    ...(maxCalories && { maxCalories: Number(maxCalories) }),
  };

  const { data, loading, error } = useQuery(GET_MEALS, { variables: { filter } });
  const meals = data?.getMeals ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="kicker mb-1">Explore</p>
      <h1 className="heading mb-8 text-4xl">Meal Library</h1>

      <div className="card mb-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
        <label className="field-label">
          Meal type
          <select className="field-input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
            <option value="">All</option>
            {MEAL_TYPES.map((m) => (
              <option key={m} value={m}>
                {prettyEnum(m)}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Diet type
          <select className="field-input" value={dietFilter} onChange={(e) => setDietFilter(e.target.value)}>
            {DIET_FILTERS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Max calories
          <input
            type="number"
            min={0}
            placeholder="No limit"
            className="field-input"
            value={maxCalories}
            onChange={(e) => setMaxCalories(e.target.value)}
          />
        </label>
      </div>

      {loading && <p className="text-slate-400">Loading meals…</p>}
      {error && <p className="text-red-400">Failed to load meals: {error.message}</p>}

      {!loading && !error && (
        <>
          <p className="mb-4 text-sm text-slate-500">{meals.length} meal(s) found</p>
          <div className="card overflow-x-auto">
            <table className="min-w-full divide-y divide-white/5 text-sm">
              <thead className="sticky top-0 bg-surface/95 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 backdrop-blur">
                <tr>
                  <th className="px-5 py-3">Meal</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Calories</th>
                  <th className="px-5 py-3">Protein</th>
                  <th className="px-5 py-3">Carbs</th>
                  <th className="px-5 py-3">Fats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {meals.map((m, i) => (
                  <tr key={m.id} className={i % 2 === 1 ? 'bg-white/[0.02]' : ''}>
                    <td className="px-5 py-3 text-slate-200">
                      <span className="inline-flex items-center gap-2">
                        <span
                          title={m.isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                          className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                            m.isVegetarian ? 'bg-emerald-400' : 'bg-red-500'
                          }`}
                        />
                        {m.name}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-200">{prettyEnum(m.mealType)}</td>
                    <td className="px-5 py-3 text-slate-200">{m.calories}</td>
                    <td className="px-5 py-3 text-slate-200">{m.protein}g</td>
                    <td className="px-5 py-3 text-slate-200">{m.carbs}g</td>
                    <td className="px-5 py-3 text-slate-200">{m.fats}g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
