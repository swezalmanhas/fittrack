import { prettyEnum } from '../utils/format';

const CATEGORY_COLORS = {
  UNDERWEIGHT: 'text-sky-400',
  NORMAL: 'text-accent',
  OVERWEIGHT: 'text-amber-400',
  OBESE: 'text-red-400',
};

function Card({ label, value, sub, valueClass = 'text-white', accented = false }) {
  return (
    <div className={`card relative overflow-hidden p-5 ${accented ? 'ring-accent/30' : ''}`}>
      <div className={`absolute inset-y-0 left-0 w-1 ${accented ? 'bg-accent' : 'bg-white/10'}`} />
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`heading mt-2 text-4xl ${valueClass}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export default function StatCards({ latestBmi, bmr, tdee, targetCalories, macros }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <Card
        label="Current BMI"
        value={latestBmi ? latestBmi.bmiValue : '—'}
        sub={latestBmi ? prettyEnum(latestBmi.category) : 'No metrics yet'}
        valueClass={latestBmi ? CATEGORY_COLORS[latestBmi.category] : 'text-white'}
        accented
      />
      <Card label="BMR" value={bmr ?? '—'} sub="kcal/day at rest" />
      <Card label="TDEE" value={tdee ?? '—'} sub="kcal/day maintenance" />
      <Card label="Target Calories" value={targetCalories ?? '—'} sub="kcal/day, goal-adjusted" valueClass="text-accent" accented />
      <Card label="Protein" value={macros ? `${macros.proteinG}g` : '—'} />
      <Card label="Carbs" value={macros ? `${macros.carbsG}g` : '—'} />
      <Card label="Fats" value={macros ? `${macros.fatsG}g` : '—'} />
    </div>
  );
}
