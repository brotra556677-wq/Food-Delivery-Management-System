import React from 'react';
import { RefreshCw, ShoppingCart, ShieldCheck, LogOut, UtensilsCrossed } from 'lucide-react';

export default function Header({
  t,
  lang,
  setLang,
  isSyncing,
  onSync,
  totalBagCount,
  onOpenBag,
  user,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight">{t('appTitle')}</h1>
            <p className="text-xs text-slate-500">{t('appSubtitle')}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'en' ? 'km' : 'en'))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {lang === 'en' ? 'ខ្មែរ' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onSync}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {t('sync')}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <ShoppingCart className="h-3.5 w-3.5 text-amber-400" />
            {t('orderBag')} ({totalBagCount})
          </button>

          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
            <span>{user?.name || 'Delivery Admin'}</span>
            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold">
              {(user?.role || 'ADMIN').toUpperCase()}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('logout')}
          </button>
        </div>
      </div>
    </header>
  );
}