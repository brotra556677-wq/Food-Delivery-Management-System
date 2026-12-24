import React from 'react';
import { X } from 'lucide-react';

export default function StoreDishModals({
  t,
  storeModalOpen,
  onCloseStoreModal,
  newStore,
  setNewStore,
  onCreateStore,
  dishModalOpen,
  onCloseDishModal,
  selectedStore,
  newDish,
  setNewDish,
  onCreateDish,
}) {
  return (
    <>
      {storeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={onCreateStore}
            className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">{t('addStore')}</h3>
              <button type="button" onClick={onCloseStoreModal}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newStore.name}
              onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
              placeholder="Store name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={newStore.address}
              onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
              placeholder="Address"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={newStore.phone}
              onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })}
              placeholder="Phone"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onCloseStoreModal}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {dishModalOpen && selectedStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <form
            onSubmit={onCreateDish}
            className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {t('addMenuDish')} — {selectedStore.name}
              </h3>
              <button type="button" onClick={onCloseDishModal}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newDish.name}
              onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              placeholder="Dish / Drink name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newDish.category}
                onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                placeholder="Category"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={newDish.price}
                onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
                placeholder="Price"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              value={newDish.image}
              onChange={(e) => setNewDish({ ...newDish, image: e.target.value })}
              placeholder="Image URL (optional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={newDish.description}
              onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
              placeholder="Description (optional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onCloseDishModal}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}