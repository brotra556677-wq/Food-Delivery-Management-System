import React from 'react';
import { Store, Package, Clock, CheckCircle2, Plus, UtensilsCrossed, Sparkles } from 'lucide-react';

function StatCard({ label, value, icon: Icon, accent }) {
  const map = {
    slate: 'bg-slate-100 text-slate-800',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  };
  return (
    <div className="flex items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
      </div>
      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${map[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}

export default function DashboardTab({
  t,
  restaurantsCount,
  totalOrders,
  pendingQueue,
  grossRevenue,
  onOpenStoreModal,
  onGoStores,
  onGoOrders,
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-slate-950 p-7 text-white shadow-lg">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          {t('kitchenConsole')}
        </div>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {t('appTitle')}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">{t('heroDesc')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('activeStores')} value={restaurantsCount} icon={Store} accent="slate" />
        <StatCard label={t('totalOrders')} value={totalOrders} icon={Package} accent="indigo" />
        <StatCard label={t('pendingQueue')} value={pendingQueue} icon={Clock} accent="amber" />
        <StatCard label={t('grossRevenue')} value={`$${grossRevenue.toFixed(2)}`} icon={CheckCircle2} accent="emerald" />
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-6">
        <h3 className="text-sm font-bold text-slate-900">{t('quickActions')}</h3>
        <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={onOpenStoreModal}
            className="rounded-2xl border border-slate-200 p-4 text-left hover:bg-slate-50"
          >
            <Plus className="h-4 w-4 text-amber-600" />
            <p className="mt-2 text-sm font-bold">{t('addStore')}</p>
            <p className="text-xs text-slate-500">POST /api/restaurants</p>
          </button>
          <button
            type="button"
            onClick={onGoStores}
            className="rounded-2xl border border-slate-200 p-4 text-left hover:bg-slate-50"
          >
            <UtensilsCrossed className="h-4 w-4 text-slate-700" />
            <p className="mt-2 text-sm font-bold">{t('browseMenu')}</p>
            <p className="text-xs text-slate-500">{restaurantsCount} {t('activeStores')}</p>
          </button>
          <button
            type="button"
            onClick={onGoOrders}
            className="rounded-2xl border border-slate-200 p-4 text-left hover:bg-slate-50"
          >
            <Package className="h-4 w-4 text-emerald-600" />
            <p className="mt-2 text-sm font-bold">{t('manageOrders')}</p>
            <p className="text-xs text-slate-500">{totalOrders} {t('totalOrders')}</p>
          </button>
        </div>
      </div>
    </div>
  );
}