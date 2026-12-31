import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserCheck, UtensilsCrossed } from 'lucide-react';

const DEMO_PASSWORD = '12345678';

export default function LoginView({
  t,
  email,
  setEmail,
  password,
  setPassword,
  authLoading,
  bannerError,
  onLogin,
}) {
  const [unlockInputs, setUnlockInputs] = useState(false);

  useEffect(() => {
    setEmail('');
    setPassword('');
  }, [setEmail, setPassword]);

  const handleFillDemo = (demoEmail) => {
    setUnlockInputs(true);
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/40 p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-amber-400">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              {t('appTitle')}
            </h1>
            <p className="text-xs font-medium text-slate-500">{t('appSubtitle')}</p>
          </div>
        </div>

        <h2 className="mt-7 text-xl font-bold text-slate-900">Sign in to workspace</h2>

        {bannerError && (
          <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {bannerError}
          </div>
        )}

        <form
          onSubmit={(e) => onLogin(e)}
          autoComplete="off"
          className="mt-4 space-y-3.5"
        >
          <input
            type="email"
            name="workspace_email_login"
            value={email}
            onChange={(e) => {
              setUnlockInputs(true);
              setEmail(e.target.value);
            }}
            onFocus={() => setUnlockInputs(true)}
            readOnly={!unlockInputs}
            autoComplete="off"
            placeholder="Email"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm placeholder:text-slate-400"
            required
          />
          <input
            type="password"
            name="workspace_password_login"
            value={password}
            onChange={(e) => {
              setUnlockInputs(true);
              setPassword(e.target.value);
            }}
            onFocus={() => setUnlockInputs(true)}
            readOnly={!unlockInputs}
            autoComplete="new-password"
            placeholder="Password"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm placeholder:text-slate-400"
            required
          />
          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-xl bg-slate-950 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={authLoading}
            onClick={() => handleFillDemo('admin@delivery.local')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Demo
          </button>
          <button
            type="button"
            disabled={authLoading}
            onClick={() => handleFillDemo('customer@delivery.local')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" />
            Customer Demo
          </button>
        </div>
      </div>
    </div>
  );
}import React from 'react';
import { ShieldCheck, UserCheck, UtensilsCrossed } from 'lucide-react';

const DEMO_PASSWORD = '12345678';

export default function LoginView({
  t,
  email,
  setEmail,
  password,
  setPassword,
  authLoading,
  bannerError,
  onLogin,
}) {
  const handleFillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/40 p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-amber-400">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              {t('appTitle')}
            </h1>
            <p className="text-xs font-medium text-slate-500">{t('appSubtitle')}</p>
          </div>
        </div>

        <h2 className="mt-7 text-xl font-bold text-slate-900">Sign in to workspace</h2>

        {bannerError && (
          <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {bannerError}
          </div>
        )}

        <form onSubmit={(e) => onLogin(e)} className="mt-4 space-y-3.5">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            placeholder="Email"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Password"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            required
          />
          <button
            type="submit"
            disabled={authLoading}
            className="w-full rounded-xl bg-slate-950 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={authLoading}
            onClick={() => handleFillDemo('admin@delivery.local')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Demo
          </button>
          <button
            type="button"
            disabled={authLoading}
            onClick={() => handleFillDemo('customer@delivery.local')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" />
            Customer Demo
          </button>
        </div>
      </div>
    </div>
  );
}
