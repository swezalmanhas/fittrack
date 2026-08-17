import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useNavigate, Link } from 'react-router-dom';
import { LOGIN } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [login, { loading, error }] = useMutation(LOGIN);
  const { login: setSession } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const { data } = await login({ variables: { input: form } });
      setSession(data.login.accessToken, data.login.user);
      navigate('/');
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
        <p className="kicker mb-4">Welcome back</p>
        <h1 className="heading text-6xl leading-[0.95] xl:text-7xl">
          Your body.
          <br />
          Your data.
          <br />
          <span className="text-accent">Your plan.</span>
        </h1>
        <p className="mt-6 max-w-sm text-slate-400">
          Every calorie target, macro gram, and workout set is computed live from your
          profile — nothing generic, nothing static.
        </p>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-16">
        <div className="card w-full max-w-sm p-8">
          <h2 className="heading mb-1 text-3xl">Log in</h2>
          <p className="mb-6 text-sm text-slate-400">Pick up right where you left off.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </label>
            {error && <p className="text-sm text-red-400">{error.message}</p>}
            <button disabled={loading} className="btn-primary mt-2">
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-400">
            No account?{' '}
            <Link to="/register" className="font-semibold text-accent hover:text-accent-hover">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
