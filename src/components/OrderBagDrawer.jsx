import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const LEGACY_DEFAULT_ADDRESS = "Toul Kork, Phnom Penh";
const DEFAULT_API_BASE = "https://flush-innocent-douglas-qualify.trycloudflare.com/api";

function getItemKey(item, fallbackIndex) {
  return item?.id ?? item?.cartKey ?? item?.key ?? item?.dish_id ?? fallbackIndex;
}

function toNumber(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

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
  onPlaceOrder,
  onSubmitOrder,
  apiBaseUrl,
  authToken,
  deliveryAddress = "",
  onDeliveryAddressChange,
  phoneNumber = "",
  onPhoneNumberChange,
  isSubmitting = false,
  placingOrder = false,
}) {
  const safeItems = useMemo(() => (Array.isArray(bagItems) ? bagItems : []), [bagItems]);

  const initialAddr =
    deliveryAddress === LEGACY_DEFAULT_ADDRESS ? "" : deliveryAddress || "";

  const [addrValue, setAddrValue] = useState(initialAddr);
  const [phoneValue, setPhoneValue] = useState(phoneNumber || "");
  const [addressError, setAddressError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [orderNotice, setOrderNotice] = useState("");
  const [submittingLocal, setSubmittingLocal] = useState(false);

  useEffect(() => {
    const next =
      deliveryAddress === LEGACY_DEFAULT_ADDRESS ? "" : deliveryAddress || "";
    setAddrValue(next);
  }, [deliveryAddress]);

  useEffect(() => {
    setPhoneValue(phoneNumber || "");
  }, [phoneNumber]);

  if (!bagOpen) return null;

  const busy = Boolean(isSubmitting || placingOrder || submittingLocal);
  const tr = (key, fallback) => (typeof t === "function" ? t(key) : fallback);

  const itemsSubtotal = safeItems.reduce((sum, item) => {
    const qty = toNumber(item?.quantity ?? item?.qty ?? 1, 1);
    const price = toNumber(item?.price ?? item?.unit_price ?? 0, 0);
    return sum + price * qty;
  }, 0);

  const itemsCount = safeItems.reduce(
    (sum, item) => sum + toNumber(item?.quantity ?? item?.qty ?? 1, 1),
    0
  );

  const displayCount = toNumber(totalItems, 0) > 0 ? toNumber(totalItems, 0) : itemsCount;
  const displaySubtotal = toNumber(subtotal, 0) > 0 ? toNumber(subtotal, 0) : itemsSubtotal;
  const displayFee = toNumber(deliveryFee, 0);
  const propTotal = toNumber(totalAmount, 0);
  const computedTotal = displaySubtotal + (displaySubtotal > 0 ? displayFee : 0);
  const displayTotal = propTotal > 0 ? propTotal : computedTotal;

  const handleAddressChange = (e) => {
    const val = e.target.value;
    setAddrValue(val);
    setOrderNotice("");
    if (typeof onDeliveryAddressChange === "function") {
      onDeliveryAddressChange(val);
    }
    if (addressError && val.trim().length > 0) {
      setAddressError("");
    }
  };

  const handlePhoneChange = (e) => {
    const val = e.target.value;
    setPhoneValue(val);
    setOrderNotice("");
    if (typeof onPhoneNumberChange === "function") {
      onPhoneNumberChange(val);
    }
    if (phoneError && val.trim().length > 0) {
      setPhoneError("");
    }
  };

  const handleRemove = (item) => {
    if (typeof onRemoveItem !== "function") return;
    const id = item?.id ?? item?.cartKey ?? item?.key ?? item?.dish_id;
    onRemoveItem(id !== undefined && id !== null ? id : item);
  };

  const handleQty = (item, nextQty) => {
    if (nextQty <= 0) {
      handleRemove(item);
      return;
    }
    if (typeof onUpdateQty !== "function") return;
    const id = item?.id ?? item?.cartKey ?? item?.key ?? item?.dish_id;
    if (onUpdateQty.length >= 2) {
      onUpdateQty(id !== undefined && id !== null ? id : item, nextQty);
    } else {
      onUpdateQty({ ...item, qty: nextQty, quantity: nextQty });
    }
  };

  const handlePlaceOrderClick = async () => {
    if (busy) return;

    const trimmedAddress = addrValue.trim();
    const trimmedPhone = phoneValue.trim();

    if (!trimmedAddress) {
      const msg = "ត្រូវតែបញ្ចូល អាស័យដ្ឋាននិងលេខទូរស័ព្ទ ជាមុនសិនទើបអនុញ្ញាតការកម្មង់";
      setAddressError("note * សូមបញ្ចូលអាស័យដ្ឋានដឹកជញ្ជូនជាមុនសិន!");
      setOrderNotice(msg);
      window.alert(msg);
      return;
    }

    if (!trimmedPhone) {
      const msg = "សូមបញ្ចូលលេខទូរស័ព្ទជាមុនសិន!";
      setPhoneError("សូមបញ្ចូល Phone Number");
      setOrderNotice(msg);
      window.alert(msg);
      return;
    }

    if (safeItems.length === 0) {
      const msg = "កន្ត្រករបស់អ្នកទទេ! សូមជ្រើសរើសមុខម្ហូបជាមុនសិន។";
      setOrderNotice(msg);
      window.alert(msg);
      return;
    }

    setAddressError("");
    setPhoneError("");
    setOrderNotice("");
    setSubmittingLocal(true);

    const payload = {
      deliveryAddress: trimmedAddress,
      delivery_address: trimmedAddress,
      phoneNumber: trimmedPhone,
      phone: trimmedPhone,
      items: safeItems,
      subtotal: displaySubtotal,
      deliveryFee: displayFee,
      delivery_fee: displayFee,
      totalAmount: displayTotal,
      total_amount: displayTotal,
    };

    try {
      const handler = onCheckout || onPlaceOrder || onSubmitOrder;
      if (typeof handler === "function") {
        await handler(payload);
        setOrderNotice("បានផ្ញើការកុម្ម៉ង់ដោយជោគជ័យ!");
        return;
      }

      const envBase =
        typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL
          ? import.meta.env.VITE_API_BASE_URL
          : DEFAULT_API_BASE;
      const base = String(apiBaseUrl || envBase).replace(/\/+$/, "");
      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      const token =
        authToken ||
        (typeof window !== "undefined"
          ? window.localStorage.getItem("token") ||
            window.localStorage.getItem("auth_token")
          : "");
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${base}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data?.message || `បញ្ជាទិញបរាជ័យ (${res.status})`;
        setOrderNotice(errMsg);
        window.alert(errMsg);
        return;
      }

      setOrderNotice("បានផ្ញើការកុម្ម៉ង់ទៅកាន់ប្រព័ន្ធដោយជោគជ័យ!");
      window.alert("បានផ្ញើការកុម្ម៉ង់ដោយជោគជ័យ!");
      if (typeof onClearBag === "function") {
        onClearBag();
      }
      if (typeof onClose === "function") {
        onClose();
      }
    } catch (err) {
      const errMsg = err?.message || "មិនអាចភ្ជាប់ទៅកាន់ server បានទេ";
      setOrderNotice(errMsg);
      window.alert(errMsg);
    } finally {
      setSubmittingLocal(false);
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
              {displayCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {safeItems.length > 0 && typeof onClearBag === "function" && (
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
          {safeItems.length === 0 ? (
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
              {safeItems.map((item, idx) => {
                const qty = toNumber(item?.quantity ?? item?.qty ?? 1, 1);
                const price = toNumber(item?.price ?? item?.unit_price ?? 0, 0);
                const rowKey = getItemKey(item, idx);
                return (
                  <div
                    key={rowKey}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{item?.name}</p>
                      {item?.storeName && (
                        <p className="truncate text-xs text-slate-400">{item.storeName}</p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-600">
                        ${(price * qty).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQty(item, qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => handleQty(item, qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {typeof onRemoveItem === "function" && (
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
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
            value={addrValue}
            onChange={handleAddressChange}
            placeholder="e.g. #12, St 123"
            className={`w-full rounded-xl border-2 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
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
            <span>note * សូមបញ្ចូលអាសយដ្ឋានដឹកជញ្ជូនជាមុនសិន!</span>
          </p>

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
            value={phoneValue}
            onChange={handlePhoneChange}
            placeholder="e.g. 089 299 456"
            className={`w-full rounded-xl border-2 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition ${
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

          {orderNotice && (
            <p
              className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                orderNotice.includes("ជោគជ័យ") ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {orderNotice.includes("ជោគជ័យ") ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{orderNotice}</span>
            </p>
          )}

          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{tr("subtotal", "Subtotal")}</span>
              <span>${displaySubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                {tr("deliveryFee", "Delivery Fee")}
                {uniqueStoreCount > 1 ? ` (${uniqueStoreCount})` : ""}
              </span>
              <span>${displayFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-slate-900">
              <span>{tr("totalAmount", "Total Amount:")}</span>
              <span>${displayTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handlePlaceOrderClick}
            className="mt-4 w-full rounded-xl bg-[#76ad99] py-3.5 text-center text-sm font-semibold text-white transition hover:bg-[#639a86] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Placing Order..." : tr("placeOrder", "Place Order")}
          </button>
        </div>
      </div>
    </div>
  );
}
