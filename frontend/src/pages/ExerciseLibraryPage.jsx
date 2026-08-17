import { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_EXERCISES } from '../graphql/operations';
import { prettyEnum } from '../utils/format';

const MUSCLE_GROUPS = ['CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'ARMS', 'CORE', 'FULL_BODY'];
const EQUIPMENT = ['BODYWEIGHT', 'DUMBBELL', 'BARBELL', 'MACHINE', 'CABLE', 'KETTLEBELL'];
const DIFFICULTIES = ['BEGINNER', 'INTERMEDIATE', 'EXPERT'];

const DIFFICULTY_COLORS = {
  BEGINNER: 'bg-emerald-400/10 text-emerald-400',
  INTERMEDIATE: 'bg-amber-400/10 text-amber-400',
  EXPERT: 'bg-red-400/10 text-red-400',
};

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="field-label">
      {label}
      <select className="field-input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {prettyEnum(o)}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function ExerciseLibraryPage() {
  const [muscleGroup, setMuscleGroup] = useState('');
  const [equipment, setEquipment] = useState('');
  const [difficulty, setDifficulty] = useState('');

  const filter = {
    ...(muscleGroup && { muscleGroup }),
    ...(equipment && { equipment }),
    ...(difficulty && { difficulty }),
  };

  const { data, loading, error } = useQuery(GET_EXERCISES, { variables: { filter } });
  const exercises = data?.getExercises ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="kicker mb-1">Explore</p>
      <h1 className="heading mb-8 text-4xl">Exercise Library</h1>

      <div className="card mb-6 grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
        <FilterSelect label="Muscle group" value={muscleGroup} onChange={setMuscleGroup} options={MUSCLE_GROUPS} />
        <FilterSelect label="Equipment" value={equipment} onChange={setEquipment} options={EQUIPMENT} />
        <FilterSelect label="Difficulty" value={difficulty} onChange={setDifficulty} options={DIFFICULTIES} />
      </div>

      {loading && <p className="text-slate-400">Loading exercises…</p>}
      {error && <p className="text-red-400">Failed to load exercises: {error.message}</p>}

      {!loading && !error && (
        <>
          <p className="mb-4 text-sm text-slate-500">{exercises.length} exercise(s) found</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {exercises.map((ex) => (
              <div key={ex.id} className="card p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg tracking-wide text-white">{ex.name}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${DIFFICULTY_COLORS[ex.difficulty]}`}>
                    {prettyEnum(ex.difficulty)}
                  </span>
                </div>
                <div className="mb-3 flex gap-2 text-xs text-slate-400">
                  <span className="rounded bg-white/5 px-2 py-1">{prettyEnum(ex.muscleGroup)}</span>
                  <span className="rounded bg-white/5 px-2 py-1">{prettyEnum(ex.equipment)}</span>
                </div>
                <p className="text-sm text-slate-400">{ex.instructions}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
