import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useNavigate, Link } from 'react-router-dom';
import { REGISTER } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [register, { loading, error }] = useMutation(REGISTER);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const { data } = await register({ variables: { input: form } });
      login(data.register.accessToken, data.register.user);
      navigate('/profile');
    } catch {
      // surfaced via the `error` object below
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-73px)] lg:grid-cols-2">
      {/* Hero side */}
      <div className="relative hidden overflow-hidden bg-background-raised lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-accent/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />
        <p className="kicker mb-4">Start today</p>
        <h1 className="heading text-6xl leading-[0.95] xl:text-7xl">
          No more
          <br />
          guesswork.
          <br />
          <span className="text-accent">Just results.</span>
        </h1>
        <p className="mt-6 max-w-sm text-slate-400">
          BMI, BMR/TDEE, macros, workout splits and meal plans — all recalculated live from
          your own numbers, every time they change.
        </p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-16">
        <div className="card w-full max-w-sm p-8">
          <h2 className="heading mb-1 text-3xl">Create account</h2>
          <p className="mb-6 text-sm text-slate-400">Takes less than a minute.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="field-label">
              Name
              <input
                className="field-input"
                placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="field-label">
              Email
              <input
                className="field-input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <label className="field-label">
              Password
              <input
                className="field-input"
                type="password"
                minLength={8}
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </label>
            {error && <p className="text-sm text-red-400">{error.message}</p>}
            <button disabled={loading} className="btn-primary mt-2">
              {loading ? 'Creating account…' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent hover:text-accent-hover">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
