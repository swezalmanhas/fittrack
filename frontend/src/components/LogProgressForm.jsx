import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { LOG_PROGRESS, GET_USER_DASHBOARD } from '../graphql/operations';

export default function LogProgressForm() {
  const today = new Date().toISOString().slice(0, 10);
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(today);
  const [logProgress, { loading, error }] = useMutation(LOG_PROGRESS, {
    refetchQueries: [{ query: GET_USER_DASHBOARD }],
  });

  async function handleSubmit(e) {
    e.preventDefault();
    await logProgress({ variables: { input: { weight: Number(weight), date } } });
    setWeight('');
  }

  return (
    <form onSubmit={handleSubmit} className="card flex flex-wrap items-end gap-4 p-5">
      <label className="field-label">
        Weight (kg)
        <input
          type="number"
          step="0.1"
          min={2}
          max={650}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="field-input"
          required
        />
      </label>
      <label className="field-label">
        Date
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="field-input"
          required
        />
      </label>
      <button disabled={loading} className="btn-primary">
        {loading ? 'Logging…' : 'Log progress'}
      </button>
      {error && <p className="text-sm text-red-400">{error.message}</p>}
    </form>
  );
}
