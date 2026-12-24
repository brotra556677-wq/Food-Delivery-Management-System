import React from 'react';
import { toMoney } from '../utils/helpers';

export default function OrdersTab({ t, orders, onOrderStatus }) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-6">
      <h2 className="text-lg font-bold text-slate-900">{t('orders')}</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <th className="py-3 pr-4">{t('orderCol')}</th>
              <th className="py-3 pr-4">{t('storeCol')}</th>
              <th className="py-3 pr-4">{t('addressCol')}</th>
              <th className="py-3 pr-4">{t('totalCol')}</th>
              <th className="py-3 pr-4">{t('statusCol')}</th>
              <th className="py-3 text-right">{t('actionCol')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="py-3.5 pr-4 font-bold">#{order.id}</td>
                <td className="py-3.5 pr-4 text-slate-700">
                  {order.restaurant?.name || order.store_name || 'Store'}
                </td>
                <td className="py-3.5 pr-4 text-slate-500">
                  {order.delivery_address || 'Phnom Penh'}
                </td>
                <td className="py-3.5 pr-4 font-bold text-emerald-700">
                  ${toMoney(order.total_amount ?? order.total ?? 0).toFixed(2)}
                </td>
                <td className="py-3.5 pr-4">
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold capitalize text-amber-700">
                    {order.status || 'pending'}
                  </span>
                </td>
                <td className="py-3.5 text-right">
                  <select
                    value={order.status || 'pending'}
                    onChange={(e) => onOrderStatus(order.id, e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium"
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="preparing">preparing</option>
                    <option value="delivered">delivered</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}