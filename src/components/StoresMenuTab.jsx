import React from 'react';
import { Plus, Power, Trash2, Search } from 'lucide-react';
import { SUGAR_LEVELS } from '../i18n/translations';
import { isDrinkItem, toMoney } from '../utils/helpers';

export default function StoresMenuTab({
  t,
  isAdmin,
  filteredStores,
  selectedStoreId,
  onSelectStore,
  storeSearch,
  setStoreSearch,
  onOpenStoreModal,
  onToggleStore,
  onDeleteStore,
  selectedStore,
  isStoreOrderable,
  menuItems,
  categories,
  categoryFilter,
  setCategoryFilter,
  dishSearch,
  setDishSearch,
  filteredDishes,
  selectedSugarByDish,
  setSelectedSugarByDish,
  onOpenDishModal,
  onAddToBag,
  onDeleteDish,
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-4 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">
            {t('activeStores')} ({filteredStores.length})
          </h2>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenStoreModal}
              className="rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white"
            >
              + {t('addStore')}
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={storeSearch}
            onChange={(e) => setStoreSearch(e.target.value)}
            placeholder={t('searchStores')}
            className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs"
          />
        </div>

        <div className="space-y-2">
          {filteredStores.map((store) => {
            const active = store.id === selectedStoreId;
            return (
              <div
                key={store.id}
                onClick={() => onSelectStore(store.id)}
                className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                  active
                    ? 'border-slate-950 bg-slate-950 text-white'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold">{store.name}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      {store.is_active ? t('orderingOpen') : t('closed')}
                    </span>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleStore(store)}
                        className="rounded-lg p-1 text-amber-400 hover:bg-white/10"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStore(store.id)}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <p className={`mt-1 text-xs ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                  {store.address || 'Takhmao'}
                </p>
                <p className={`text-xs ${active ? 'text-slate-400' : 'text-slate-500'}`}>
                  {store.phone || ''}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-5 lg:col-span-8">
        {selectedStore ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold">{selectedStore.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isStoreOrderable
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isStoreOrderable ? t('orderingOpen') : t('closed')}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {menuItems.length} {t('dishesAvailable')}
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenDishModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Plus className="h-4 w-4" />
                  {t('addMenuDish')}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                      categoryFilter === cat
                        ? 'bg-slate-950 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={dishSearch}
                onChange={(e) => setDishSearch(e.target.value)}
                placeholder={t('searchDishes')}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>

            {filteredDishes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
                {t('noDishes')}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredDishes.map((dish) => {
                  const drink = isDrinkItem(dish.category, dish.name);
                  const sugar = selectedSugarByDish[dish.id] || '100%';
                  return (
                    <div
                      key={dish.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                            {dish.category || 'SIGNATURE'}
                          </span>
                          <span className="text-sm font-extrabold text-emerald-700">
                            ${toMoney(dish.price).toFixed(2)}
                          </span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{dish.name}</h3>
                        <p className="mt-1 text-xs text-slate-500">{dish.description || ''}</p>

                        {drink && (
                          <div className="mt-3 rounded-xl bg-slate-50 p-2.5">
                            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
                              {t('sugarLevel')}: {sugar}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {SUGAR_LEVELS.map((lvl) => (
                                <button
                                  key={lvl}
                                  type="button"
                                  onClick={() =>
                                    setSelectedSugarByDish((prev) => ({
                                      ...prev,
                                      [dish.id]: lvl,
                                    }))
                                  }
                                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                    sugar === lvl
                                      ? 'bg-emerald-700 text-white'
                                      : 'border border-slate-200 bg-white text-slate-700'
                                  }`}
                                >
                                  {lvl}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!isStoreOrderable}
                          onClick={() => onAddToBag(dish)}
                          className={`flex-1 rounded-xl py-2.5 text-xs font-semibold ${
                            isStoreOrderable
                              ? 'bg-slate-950 text-white hover:bg-slate-800'
                              : 'cursor-not-allowed bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isStoreOrderable ? `+ ${t('orderBag')}` : t('closed')}
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => onDeleteDish(dish.id)}
                            className="rounded-xl border border-slate-200 p-2.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">{t('activeStores')}</p>
        )}
      </section>
    </div>
  );
}