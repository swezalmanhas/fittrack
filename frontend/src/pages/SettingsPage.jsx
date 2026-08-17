import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { UPDATE_ACCOUNT, CHANGE_PASSWORD } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [accountForm, setAccountForm] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [updateAccount, { loading: savingAccount, error: accountError }] = useMutation(UPDATE_ACCOUNT);
  const [accountSaved, setAccountSaved] = useState(false);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [changePassword, { loading: savingPassword, error: passwordError }] = useMutation(CHANGE_PASSWORD);
  const [passwordSaved, setPasswordSaved] = useState(false);

  async function handleAccountSubmit(e) {
    e.preventDefault();
    setAccountSaved(false);
    try {
      const { data } = await updateAccount({ variables: { input: accountForm } });
      updateUser({ ...user, name: data.updateAccount.name, email: data.updateAccount.email });
      setAccountSaved(true);
    } catch {
      // surfaced via accountError
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordSaved(false);
    try {
      await changePassword({ variables: { input: passwordForm } });
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setPasswordSaved(true);
    } catch {
      // surfaced via passwordError
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="kicker mb-1">Account</p>
      <h1 className="heading mb-8 text-4xl">Settings</h1>

      <div className="flex flex-col gap-8">
        <form onSubmit={handleAccountSubmit} className="card flex flex-col gap-4 p-6 sm:p-8">
          <h2 className="heading text-xl">Profile Info</h2>
          <label className="field-label">
            Name
            <input
              className="field-input"
              value={accountForm.name}
              onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
              required
            />
          </label>
          <label className="field-label">
            Email
            <input
              type="email"
              className="field-input"
              value={accountForm.email}
              onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
              required
            />
          </label>
          {accountError && <p className="text-sm text-red-400">{accountError.message}</p>}
          {accountSaved && <p className="text-sm text-accent">Saved.</p>}
          <button disabled={savingAccount} className="btn-primary self-start">
            {savingAccount ? 'Saving…' : 'Save changes'}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="card flex flex-col gap-4 p-6 sm:p-8">
          <h2 className="heading text-xl">Change Password</h2>
          <label className="field-label">
            Current password
            <input
              type="password"
              className="field-input"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />
          </label>
          <label className="field-label">
            New password
            <input
              type="password"
              minLength={8}
              placeholder="Min. 8 characters"
              className="field-input"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
            />
          </label>
          {passwordError && <p className="text-sm text-red-400">{passwordError.message}</p>}
          {passwordSaved && <p className="text-sm text-accent">Password updated.</p>}
          <button disabled={savingPassword} className="btn-primary self-start">
            {savingPassword ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
