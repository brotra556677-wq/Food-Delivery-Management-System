import React, { useState } from "react";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Phone,
  AlertCircle,
} from "lucide-react";

export default function OrderBagDrawer({
  t,
  bagOpen,
  onClose,
  bagItems = [],
  totalItems = 0,
  subtotal = 0,
  deliveryFee = 0,
  totalAmount = 0,
  uniqueStoreCount = 1,
  onClearBag,
  onRemoveItem,
  onUpdateQty,
  onCheckout,
  deliveryAddress = "",
  onDeliveryAddressChange,
  phoneNumber = "",
  onPhoneNumberChange,
  isSubmitting = false,
}) {
  const [localAddress, setLocalAddress] = useState(
    deliveryAddress === "Toul Kork, Phnom Penh" ? "" : deliveryAddress
  );
  const [localPhone, setLocalPhone] = useState(phoneNumber || "");
  const [addressError, setAddressError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  if (!bagOpen) return null;

  const currentAddress =
    typeof onDeliveryAddressChange === "function"
      ? deliveryAddress === "Toul Kork, Phnom Penh"
        ? ""
        : deliveryAddress
      : localAddress;

  const currentPhone =
    typeof onPhoneNumberChange === "function" ? phoneNumber : localPhone;

  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);

  const handleAddressChange = (e) => {
    const val = e.target.value;
    setLocalAddress(val);
    if (typeof onDeliveryAddressChange === "function") {
      onDeliveryAddressChange(val);
    }
    if (addressError && val.trim().length > 0) {
      setAddressError("");
    }
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setLocalPhone(val);
    if (typeof onPhoneNumberChange === "function") {
      onPhoneNumberChange(val);
    }
    if (phoneError && val.trim().length > 0) {
      setPhoneError("");
    }
  };

  const handlePlaceOrder = async () => {
    const trimmedAddress = (currentAddress || "").trim();
    const trimmedPhone = (currentPhone || "").trim();

    if (!trimmedAddress) {
      const msg = "សូមបញ្ចូលអាសយដ្ឋានដឹកជញ្ជូនជាមុនសិន!";
      setAddressError("note* ត្រូវតែបញ្ចូល Address ទើបអនុញ្ញាត ordering");
      window.alert(msg);
      return;
    }

    if (!trimmedPhone) {
      const msg = "សូមបញ្ចូលលេខទូរស័ព្ទជាមុនសិន!";
      setPhoneError("សូមបញ្ចូល Phone Number");
      window.alert(msg);
      return;
    }

    if (bagItems.length === 0) {
      const msg = "កន្ត្រករបស់អ្នកទទេ! សូមជ្រើសរើសមុខម្ហូបជាមុនសិន។";
      setAddressError(msg);
      window.alert(msg);
      return;
    }

    setAddressError("");
    setPhoneError("");
    if (typeof onCheckout === "function") {
      await onCheckout({
        deliveryAddress: trimmedAddress,
        phoneNumber: trimmedPhone,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-slate-900">
              {tr("yourOrderCart", "Your Order Cart")}
            </h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {totalItems}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {bagItems.length > 0 && typeof onClearBag === "function" && (
              <button
                type="button"
                onClick={onClearBag}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                {tr("clear", "Clear")}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Items / Empty State */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {bagItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <ShoppingBag className="mb-3 h-12 w-12 stroke-[1.5]" />
              <p className="text-base font-medium text-slate-600">
                {tr("emptyBagTitle", "Your Order Bag is empty")}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {tr("emptyBagHint", "Select any open store and click + Order Bag.")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bagItems.map((item) => {
                const qty = item.quantity ?? item.qty ?? 1;
                const price = Number(item.price || 0);
                return (
                  <div
                    key={item.id ?? `${item.name}-${qty}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{item.name}</p>
                      {item.storeName && (
                        <p className="truncate text-xs text-slate-400">{item.storeName}</p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-600">
                        ${(price * qty).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty && onUpdateQty(item, qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty && onUpdateQty(item, qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {typeof onRemoveItem === "function" && (
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item)}
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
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
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          {/* Delivery Address */}
          <label
            htmlFor="order-bag-address"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <MapPin className="h-4 w-4 text-rose-500" />
            <span>{tr("deliveryAddress", "Delivery Address")}</span>
            <span className="text-rose-500">*</span>
          </label>

          <input
            id="order-bag-address"
            type="text"
            required
            value={currentAddress}
            onChange={handleAddressChange}
            placeholder="e.g. #12, St 123"
            className={`w-full rounded-xl border-2 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              addressError
                ? "border-rose-500 bg-rose-50/40 focus:border-rose-600"
                : "border-blue-500 focus:border-blue-600"
            }`}
          />

          <p
            className={`mt-1.5 flex items-center gap-1.5 text-xs ${
              addressError ? "font-semibold text-rose-600" : "text-slate-500"
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>note* ត្រូវតែបញ្ចូល Address ទើបអនុញ្ញាត ordering</span>
          </p>

          {/* Phone Number */}
          <label
            htmlFor="order-bag-phone"
            className="mt-3 mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>Phone Number</span>
            <span className="text-rose-500">*</span>
          </label>

          <input
            id="order-bag-phone"
            type="tel"
            required
            value={currentPhone}
            onChange={handlePhoneChange}
            placeholder="e.g. 089 299 456"
            className={`w-full rounded-xl border-2 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              phoneError
                ? "border-rose-500 bg-rose-50/40 focus:border-rose-600"
                : "border-slate-300 focus:border-blue-600"
            }`}
          />

          {phoneError && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{phoneError}</span>
            </p>
          )}

          {/* Totals */}
          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{tr("subtotal", "Subtotal")}</span>
              <span>${Number(subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                {tr("deliveryFee", "Delivery Fee")}
                {uniqueStoreCount > 1 ? ` (${uniqueStoreCount})` : ""}
              </span>
              <span>${Number(deliveryFee).toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
              <span>{tr("totalAmount", "Total Amount:")}</span>
              <span>${Number(totalAmount).toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handlePlaceOrder}
            className="mt-4 w-full rounded-xl bg-[#76ad99] py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#639a86] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Placing Order..." : tr("placeOrder", "Place Order")}
          </button>
        </div>
      </div>
    </div>
  );
}import React, { useState } from "react";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Phone,
  AlertCircle,
} from "lucide-react";

export default function OrderBagDrawer({
  t,
  bagOpen,
  onClose,
  bagItems = [],
  totalItems = 0,
  subtotal = 0,
  deliveryFee = 0,
  totalAmount = 0,
  uniqueStoreCount = 1,
  onClearBag,
  onRemoveItem,
  onUpdateQty,
  onCheckout,
  deliveryAddress = "",
  onDeliveryAddressChange,
  phoneNumber = "",
  onPhoneNumberChange,
  isSubmitting = false,
}) {
  const [addressError, setAddressError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  if (!bagOpen) return null;

  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);

  const handleAddressChange = (e) => {
    const val = e.target.value;
    if (typeof onDeliveryAddressChange === "function") {
      onDeliveryAddressChange(val);
    }
    if (addressError && val.trim().length > 0) {
      setAddressError("");
    }
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    if (typeof onPhoneNumberChange === "function") {
      onPhoneNumberChange(val);
    }
    if (phoneError && val.trim().length > 0) {
      setPhoneError("");
    }
  };

  const handlePlaceOrder = async () => {
    const trimmedAddress = (deliveryAddress || "").trim();
    const trimmedPhone = (phoneNumber || "").trim();

    if (!trimmedAddress) {
      const msg = "សូមបញ្ចូលអាសយដ្ឋានដឹកជញ្ជូនជាមុនសិន!";
      setAddressError("note* ត្រូវតែបញ្ចូល Address ទើបអនុញ្ញាត ordering");
      window.alert(msg);
      return;
    }

    if (!trimmedPhone) {
      const msg = "សូមបញ្ចូលលេខទូរស័ព្ទជាមុនសិន!";
      setPhoneError("សូមបញ្ចូល Phone Number");
      window.alert(msg);
      return;
    }

    if (bagItems.length === 0) {
      const msg = "កន្ត្រករបស់អ្នកទទេ! សូមជ្រើសរើសមុខម្ហូបជាមុនសិន។";
      setAddressError(msg);
      window.alert(msg);
      return;
    }

    setAddressError("");
    setPhoneError("");
    if (typeof onCheckout === "function") {
      await onCheckout({
        deliveryAddress: trimmedAddress,
        phoneNumber: trimmedPhone,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-semibold text-slate-900">
              {tr("yourOrderCart", "Your Order Cart")}
            </h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {totalItems}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {bagItems.length > 0 && typeof onClearBag === "function" && (
              <button
                type="button"
                onClick={onClearBag}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                {tr("clear", "Clear")}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Items / Empty State */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {bagItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <ShoppingBag className="mb-3 h-12 w-12 stroke-[1.5]" />
              <p className="text-base font-medium text-slate-600">
                {tr("emptyBagTitle", "Your Order Bag is empty")}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {tr("emptyBagHint", "Select any open store and click + Order Bag.")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bagItems.map((item) => {
                const qty = item.quantity ?? item.qty ?? 1;
                const price = Number(item.price || 0);
                return (
                  <div
                    key={item.id ?? `${item.name}-${qty}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{item.name}</p>
                      {item.storeName && (
                        <p className="truncate text-xs text-slate-400">{item.storeName}</p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-600">
                        ${(price * qty).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty && onUpdateQty(item, qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty && onUpdateQty(item, qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {typeof onRemoveItem === "function" && (
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item)}
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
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
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          {/* Delivery Address */}
          <label
            htmlFor="order-bag-address"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <MapPin className="h-4 w-4 text-rose-500" />
            <span>{tr("deliveryAddress", "Delivery Address")}</span>
            <span className="text-rose-500">*</span>
          </label>

          <input
            id="order-bag-address"
            type="text"
            required
            value={deliveryAddress}
            onChange={handleAddressChange}
            placeholder="e.g. #12, St 123, Phnom Penh"
            className={`w-full rounded-xl border-2 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              addressError
                ? "border-rose-500 bg-rose-50/40 focus:border-rose-600"
                : "border-blue-500 focus:border-blue-600"
            }`}
          />

          <p
            className={`mt-1.5 flex items-center gap-1.5 text-xs ${
              addressError ? "font-semibold text-rose-600" : "text-slate-500"
            }`}
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>note* ត្រូវតែបញ្ចូល Address ទើបអនុញ្ញាត ordering</span>
          </p>

          {/* Phone Number */}
          <label
            htmlFor="order-bag-phone"
            className="mt-3 mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <Phone className="h-4 w-4 text-emerald-600" />
            <span>{tr("phoneNumber", "Phone Number")}</span>
            <span className="text-rose-500">*</span>
          </label>

          <input
            id="order-bag-phone"
            type="tel"
            required
            value={phoneNumber}
            onChange={handlePhoneChange}
            placeholder="e.g. 089 299 456"
            className={`w-full rounded-xl border-2 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
              phoneError
                ? "border-rose-500 bg-rose-50/40 focus:border-rose-600"
                : "border-slate-300 focus:border-blue-600"
            }`}
          />

          {phoneError && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{phoneError}</span>
            </p>
          )}

          {/* Totals */}
          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{tr("subtotal", "Subtotal")}</span>
              <span>${Number(subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                {tr("deliveryFee", "Delivery Fee")}
                {uniqueStoreCount > 1 ? ` (${uniqueStoreCount})` : ""}
              </span>
              <span>${Number(deliveryFee).toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
              <span>{tr("totalAmount", "Total Amount:")}</span>
              <span>${Number(totalAmount).toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handlePlaceOrder}
            className="mt-4 w-full rounded-xl bg-[#76ad99] py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#639a86] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Placing Order..." : tr("placeOrder", "Place Order")}
          </button>
        </div>
      </div>
    </div>
  );
}
