import React from 'react';
import { ShoppingCart, Trash2, X, MapPin, Minus, Plus } from 'lucide-react';
import { SUGAR_LEVELS } from '../i18n/translations';
import { toMoney } from '../utils/helpers';

export default function OrderBagDrawer({
  t,
  bagOpen,
  onClose,
  bagItems,
  totalBagCount,
  uniqueStoresInBag,
  onClearBag,
  onRemoveItem,
  onUpdateQty,
  onChangeSugarInBag,
  deliveryAddress,
  setDeliveryAddress,
  subtotalBag,
  deliveryFee,
  totalBagAmount,
  isPlacingOrder,
  onPlaceOrder,
}) {
  if (!bagOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">{t('yourOrderCart')}</h2>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                {totalBagCount}
              </span>
            </div>
            {uniqueStoresInBag.length > 0 && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                {uniqueStoresInBag.length} {t('storeCol')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {bagItems.length > 0 && (
              <button
                type="button"
                onClick={onClearBag}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t('clear')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {bagItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingCart className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">{t('emptyBag')}</p>
              <p className="mt-1 text-xs text-slate-400">{t('emptyBagHint')}</p>
            </div>
          ) : (
            bagItems.map((item) => (
              <div
                key={item.key}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/75 p-3.5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-extrabold text-slate-400">
                        {item.isDrink ? 'DRINK' : 'FOOD'}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[11px] font-semibold text-amber-700">
                          {item.restaurantName}
                        </p>
                        <h3 className="truncate text-sm font-bold text-slate-900">{item.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {item.isDrink && (
                      <div className="mt-1">
                        <p className="text-xs text-slate-500">
                          {t('sugarLevel')}: {item.sugarLevel || '100%'}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {SUGAR_LEVELS.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => onChangeSugarInBag(item.key, lvl)}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                (item.sugarLevel || '100%') === lvl
                                  ? 'bg-emerald-700 text-white'
                                  : 'border border-slate-200 bg-white text-slate-600'
                              }`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="mt-1.5 text-sm font-extrabold text-emerald-700">
                      ${(toMoney(item.price) * toMoney(item.qty)).toFixed(2)}
                    </p>
                  </div>

                  <div className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, toMoney(item.qty) - 1)}
                      className="rounded-l-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[1.75rem] text-center text-xs font-bold text-slate-900">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.key, toMoney(item.qty) + 1)}
                      className="rounded-r-xl px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-3 border-t border-slate-200 bg-white px-5 py-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <MapPin className="h-3.5 w-3.5 text-rose-500" />
              {t('deliveryAddress')}
            </label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder={t('addressPlaceholder')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="space-y-1 pt-1 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>{t('subtotal')}</span>
              <span className="font-semibold text-slate-800">${subtotalBag.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t('deliveryFee')}</span>
              <span className="font-semibold text-slate-800">${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 text-sm font-extrabold text-slate-900">
              <span>{t('totalAmount')}</span>
              <span>${totalBagAmount.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={bagItems.length === 0 || isPlacingOrder || !deliveryAddress.trim()}
            onClick={onPlaceOrder}
            className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {isPlacingOrder ? t('placingOrder') : t('placeOrder')}
          </button>
        </div>
      </div>
    </div>
  );
}