import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import {
  UPDATE_USER_METRICS,
  GENERATE_WORKOUT_PLAN,
  GENERATE_DIET_PLAN,
  GET_USER_DASHBOARD,
} from '../graphql/operations';

// GraphQL enum literals — NestJS's registerEnumType() exposes the TS enum
// KEYS (uppercase) as the schema's enum values, not their lowercase string
// values, so these must match `entities/enums.ts` key names exactly.
const GENDERS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];
const ACTIVITY_LEVELS = [
  { value: 'SEDENTARY', label: 'Sedentary' },
  { value: 'LIGHT', label: 'Light' },
  { value: 'MODERATE', label: 'Moderate' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'VERY_ACTIVE', label: 'Very Active' },
];
const GOALS = [
  { value: 'LOSE_WEIGHT', label: 'Lose Weight' },
  { value: 'MAINTAIN', label: 'Maintain' },
  { value: 'GAIN_MUSCLE', label: 'Gain Muscle' },
];
const EXPERIENCE_LEVELS = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'EXPERT', label: 'Expert' },
];
const DIET_PREFERENCES = [
  { value: 'VEG', label: 'Vegetarian' },
  { value: 'NON_VEG', label: 'Non-Vegetarian' },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: 25,
    gender: 'MALE',
    height: 175,
    weight: 70,
    activityLevel: 'MODERATE',
    goal: 'MAINTAIN',
    experienceLevel: 'BEGINNER',
    dietPreference: 'NON_VEG',
  });

  const [updateUserMetrics, { loading: savingMetrics, error }] = useMutation(UPDATE_USER_METRICS, {
    refetchQueries: [{ query: GET_USER_DASHBOARD }],
  });
  const [generateWorkoutPlan, { loading: genWorkout }] = useMutation(GENERATE_WORKOUT_PLAN, {
    refetchQueries: [{ query: GET_USER_DASHBOARD }],
  });
  const [generateDietPlan, { loading: genDiet }] = useMutation(GENERATE_DIET_PLAN, {
    refetchQueries: [{ query: GET_USER_DASHBOARD }],
  });

  function field(name, transform = (v) => v) {
    return {
      value: form[name],
      onChange: (e) => setForm({ ...form, [name]: transform(e.target.value) }),
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await updateUserMetrics({
      variables: {
        input: {
          age: Number(form.age),
          gender: form.gender,
          height: Number(form.height),
          weight: Number(form.weight),
          activityLevel: form.activityLevel,
          goal: form.goal,
          experienceLevel: form.experienceLevel,
          dietPreference: form.dietPreference,
        },
      },
    });
    await Promise.all([generateWorkoutPlan(), generateDietPlan()]);
    navigate('/');
  }

  const busy = savingMetrics || genWorkout || genDiet;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="kicker mb-2">Step 1</p>
      <h1 className="heading text-4xl">Your profile</h1>
      <p className="mb-8 mt-2 max-w-xl text-slate-400">
        Every number on your dashboard — BMI, calories, macros, workout split, diet plan — is
        recomputed live from what you enter here.
      </p>

      <form onSubmit={handleSubmit} className="card grid grid-cols-1 gap-5 p-6 sm:grid-cols-2 sm:p-8">
        <label className="field-label">
          Age
          <input type="number" min={13} max={100} className="field-input" {...field('age', Number)} required />
        </label>

        <label className="field-label">
          Gender
          <select className="field-input" {...field('gender')}>
            {GENDERS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Height (cm)
          <input
            type="number"
            min={50}
            max={272}
            step="0.1"
            className="field-input"
            {...field('height', Number)}
            required
          />
        </label>

        <label className="field-label">
          Weight (kg)
          <input
            type="number"
            min={2}
            max={650}
            step="0.1"
            className="field-input"
            {...field('weight', Number)}
            required
          />
        </label>

        <label className="field-label">
          Activity level
          <select className="field-input" {...field('activityLevel')}>
            {ACTIVITY_LEVELS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Goal
          <select className="field-input" {...field('goal')}>
            {GOALS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Experience level
          <select className="field-input" {...field('experienceLevel')}>
            {EXPERIENCE_LEVELS.map((x) => (
              <option key={x.value} value={x.value}>
                {x.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label">
          Diet preference
          <select className="field-input" {...field('dietPreference')}>
            {DIET_PREFERENCES.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="sm:col-span-2 text-sm text-red-400">{error.message}</p>}

        <button disabled={busy} className="btn-primary sm:col-span-2">
          {busy ? 'Saving & generating plans…' : 'Save & generate my plans'}
        </button>
      </form>
    </div>
  );
}
