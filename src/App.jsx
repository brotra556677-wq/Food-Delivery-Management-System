import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Store, Package, Plus, X } from 'lucide-react';
import { BAG_STORAGE_KEY, UI_TEXT } from './i18n/translations';
import {
  buildBagKey,
  isDrinkItem,
  normalizeList,
  readSavedBag,
  toMoney,
} from './utils/helpers';
import Header from './components/Header';
import LoginView from './components/LoginView';
import DashboardTab from './components/DashboardTab';
import StoresMenuTab from './components/StoresMenuTab';
import OrdersTab from './components/OrdersTab';
import OrderBagDrawer from './components/OrderBagDrawer';
import StoreDishModals from './components/StoreDishModals';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const DEFAULT_PHONE = '089 299 456';

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const t = useCallback((key) => UI_TEXT[lang]?.[key] ?? UI_TEXT.en[key] ?? key, [lang]);

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('token') || localStorage.getItem('auth_token') || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('srokbite_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [restaurants, setRestaurants] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [storeSearch, setStoreSearch] = useState('');
  const [dishSearch, setDishSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedSugarByDish, setSelectedSugarByDish] = useState({});

  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState(readSavedBag);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', address: 'Takhmao', phone: DEFAULT_PHONE, is_active: true });
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [newDish, setNewDish] = useState({ name: '', category: 'Drinks', price: '2.75', description: '', image: '' });

  const [isSyncing, setIsSyncing] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {}
  }, [bagItems]);

  const authHeaders = useMemo(() => {
    const h = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [token]);

  const isAdmin = (user?.role || 'admin').toLowerCase() === 'admin';

  const fetchStores = useCallback(async () => {
    const res = await fetch(`${API_BASE}/restaurants`, { headers: authHeaders });
    if (!res.ok) throw new Error(`Failed to load stores (${res.status})`);
    const list = normalizeList(await res.json());
    setRestaurants(list);
    setSelectedStoreId((prev) => (list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
    return list;
  }, [authHeaders]);

  const fetchMenuForStore = useCallback(
    async (storeId) => {
      if (!storeId) return setMenuItems([]);
      const res = await fetch(`${API_BASE}/restaurants/${storeId}/menu-items`, { headers: authHeaders });
      if (!res.ok) throw new Error(`Failed to load menu (${res.status})`);
      setMenuItems(normalizeList(await res.json()));
    },
    [authHeaders]
  );

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    const res = await fetch(`${API_BASE}/orders`, { headers: authHeaders });
    if (res.ok) setOrders(normalizeList(await res.json()));
  }, [authHeaders, token]);

  const syncAll = useCallback(
    async (targetStoreId) => {
      if (!token) return;
      setIsSyncing(true);
      setBannerError('');
      try {
        const list = await fetchStores();
        const idToLoad = targetStoreId ?? selectedStoreId ?? list[0]?.id ?? null;
        await Promise.all([fetchMenuForStore(idToLoad), fetchOrders()]);
      } catch (err) {
        setBannerError(err?.message || 'Sync failed');
      } finally {
        setIsSyncing(false);
      }
    },
    [token, fetchStores, fetchMenuForStore, fetchOrders, selectedStoreId]
  );

  useEffect(() => {
    if (token) syncAll();
  }, [token, syncAll]);

  useEffect(() => {
    if (token && selectedStoreId) {
      fetchMenuForStore(selectedStoreId).catch((err) => setBannerError(err?.message || 'Failed to load menu'));
    }
  }, [token, selectedStoreId, fetchMenuForStore]);

  const handleLogin = async (e, demoEmail, demoPassword) => {
    if (e) e.preventDefault();
    setAuthLoading(true);
    setBannerError('');
    try {
      const targetEmail = demoEmail || email;
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, password: demoPassword || password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Login failed (${res.status})`);
      const nextToken = data.token || data.access_token || '';
      const nextUser = data.user || {
        name: targetEmail.toLowerCase().includes('customer') ? 'Customer Demo' : 'Delivery Admin',
        role: targetEmail.toLowerCase().includes('customer') ? 'customer' : 'admin',
      };
      localStorage.setItem('token', nextToken);
      localStorage.setItem('srokbite_user', JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
    } catch (err) {
      setBannerError(err?.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) await fetch(`${API_BASE}/logout`, { method: 'POST', headers: authHeaders });
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('srokbite_user');
    setToken('');
    setUser(null);
    setEmail('');
    setPassword('');
  };

  const selectedStore = useMemo(() => restaurants.find((r) => r.id === selectedStoreId) || null, [restaurants, selectedStoreId]);
  const isStoreOrderable = Boolean(selectedStore && (selectedStore.is_active === true || selectedStore.is_active === 1) && menuItems.length > 0);
  const categories = useMemo(() => ['All', ...new Set(menuItems.map((m) => m.category).filter(Boolean))], [menuItems]);
  const filteredStores = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    return q ? restaurants.filter((r) => `${r.name || ''} ${r.address || ''} ${r.phone || ''}`.toLowerCase().includes(q)) : restaurants;
  }, [restaurants, storeSearch]);
  const filteredDishes = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchQ = !q || `${item.name || ''} ${item.description || ''} ${item.category || ''}`.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [menuItems, categoryFilter, dishSearch]);

  const totalOrders = orders.length;
  const pendingQueue = orders.filter((o) => (o.status || 'pending').toLowerCase() === 'pending').length;
  const grossRevenue = orders.reduce((sum, o) => sum + toMoney(o.total_amount ?? o.total ?? 0), 0);
  const totalBagCount = bagItems.reduce((sum, i) => sum + toMoney(i.qty ?? i.quantity ?? 1), 0);
  const subtotalBag = bagItems.reduce(
    (sum, i) => sum + toMoney(i.price ?? i.unit_price ?? 0) * toMoney(i.qty ?? i.quantity ?? 1),
    0
  );
  const uniqueStoresInBag = useMemo(() => {
    const map = new Map();
    bagItems.forEach((i) => map.set(i.restaurantId, i.restaurantName));
    return Array.from(map.entries());
  }, [bagItems]);
  const storeFeeCount = Math.max(uniqueStoresInBag.length, 1);
  const deliveryFee = bagItems.length > 0 ? 1.0 * storeFeeCount : 0;
  const totalBagAmount = subtotalBag + deliveryFee;

  const handleAddToBag = (dish, options = {}) => {
    if (!selectedStore || !isStoreOrderable) return;
    const drink = isDrinkItem(dish.category, dish.name);
    const chosenSugar = drink ? selectedSugarByDish[dish.id] || '100%' : undefined;
    const key = buildBagKey(selectedStore.id, dish.id, chosenSugar);
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: toMoney(i.qty ?? i.quantity ?? 1) + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          restaurantId: selectedStore.id,
          restaurantName: selectedStore.name,
          menuItemId: dish.id,
          name: dish.name,
          category: dish.category || (drink ? 'Drinks' : 'Signature'),
          price: toMoney(dish.price),
          qty: 1,
          image: dish.image || dish.image_url || dish.thumbnail || null,
          isDrink: drink,
          sugarLevel: chosenSugar,
        },
      ];
    });
    setBannerError('');
    setBannerSuccess(`${dish.name}${chosenSugar ? ` (${chosenSugar})` : ''} — ${t('addedToBag')}`);
    if (options?.openDrawer === true) {
      setBagOpen(true);
    }
  };

  const handleUpdateQty = (key, nextQty) => {
    if (nextQty <= 0) return setBagItems((prev) => prev.filter((i) => i.key !== key));
    setBagItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: nextQty, quantity: nextQty } : i))
    );
  };

  const handleChangeSugarInBag = (key, nextSugar) => {
    setBagItems((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const nextKey = buildBagKey(target.restaurantId, target.menuItemId, nextSugar);
      if (nextKey === key) return prev;
      const rest = prev.filter((i) => i.key !== key);
      const dup = rest.find((i) => i.key === nextKey);
      if (dup) {
        return rest.map((i) =>
          i.key === nextKey
            ? { ...i, qty: toMoney(i.qty ?? i.quantity ?? 1) + toMoney(target.qty ?? target.quantity ?? 1) }
            : i
        );
      }
      return [...rest, { ...target, key: nextKey, sugarLevel: nextSugar }];
    });
  };

  const handlePlaceOrder = async (checkoutPayload = {}) => {
    const resolvedAddress = (checkoutPayload.deliveryAddress ?? deliveryAddress ?? '').trim();
    const resolvedPhone = (checkoutPayload.phoneNumber ?? phoneNumber ?? '').trim();
    if (bagItems.length === 0 || !resolvedAddress) return;

    setDeliveryAddress(resolvedAddress);
    if (resolvedPhone) setPhoneNumber(resolvedPhone);

    setIsPlacingOrder(true);
    setBannerError('');
    try {
      const byStore = bagItems.reduce((acc, i) => {
        (acc[i.restaurantId] ||= []).push(i);
        return acc;
      }, {});
      const perStoreFee = bagItems.length > 0 ? 1.0 : 0;

      for (const [restaurantId, items] of Object.entries(byStore)) {
        const res = await fetch(`${API_BASE}/orders`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            restaurant_id: Number(restaurantId),
            delivery_address: resolvedAddress,
            phone: resolvedPhone || DEFAULT_PHONE,
            delivery_fee: perStoreFee,
            items: items.map((i) => ({
              restaurant_id: i.restaurantId,
              menu_item_id: i.menuItemId,
              quantity: toMoney(i.qty ?? i.quantity ?? 1),
              sugar_level: i.isDrink ? i.sugarLevel || '100%' : null,
            })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || `Order failed (${res.status})`);
      }
      setBagItems([]);
      setBagOpen(false);
      setBannerSuccess(t('orderPlaced'));
      await fetchOrders();
      setActiveTab('orders');
    } catch (err) {
      setBannerError(err?.message || 'Could not place order');
      throw err;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/restaurants`, { method: 'POST', headers: authHeaders, body: JSON.stringify(newStore) });
    if (!res.ok) return setBannerError(`Create store failed (${res.status})`);
    setStoreModalOpen(false);
    setNewStore({ name: '', address: 'Takhmao', phone: DEFAULT_PHONE, is_active: true });
    await fetchStores();
    setActiveTab('stores');
  };

  const handleToggleStore = async (store) => {
    const res = await fetch(`${API_BASE}/restaurants/${store.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ is_active: !store.is_active }),
    });
    if (!res.ok) return setBannerError(`Toggle failed (${res.status})`);
    await fetchStores();
  };

  const handleDeleteStore = async (storeId) => {
    const res = await fetch(`${API_BASE}/restaurants/${storeId}`, { method: 'DELETE', headers: authHeaders });
    if (!res.ok) return setBannerError(`Delete failed (${res.status})`);
    if (selectedStoreId === storeId) setSelectedStoreId(null);
    await fetchStores();
  };

  const handleCreateDish = async (e) => {
    e.preventDefault();
    if (!selectedStore) return;
    const res = await fetch(`${API_BASE}/restaurants/${selectedStore.id}/menu-items`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: newDish.name.trim(),
        category: newDish.category.trim() || 'Signature',
        price: toMoney(newDish.price),
        description: newDish.description.trim(),
        image: newDish.image.trim() || null,
        is_available: true,
      }),
    });
    if (!res.ok) return setBannerError(`Add dish failed (${res.status})`);
    setDishModalOpen(false);
    setNewDish({ name: '', category: 'Drinks', price: '2.75', description: '', image: '' });
    await fetchMenuForStore(selectedStore.id);
  };

  const handleDeleteDish = async (dishId) => {
    const res = await fetch(`${API_BASE}/menu-items/${dishId}`, { method: 'DELETE', headers: authHeaders });
    if (!res.ok) return setBannerError(`Delete dish failed (${res.status})`);
    if (selectedStoreId) await fetchMenuForStore(selectedStoreId);
  };

  const handleOrderStatus = async (orderId, status) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return setBannerError(`Status update failed (${res.status})`);
    await fetchOrders();
  };

  if (!token) {
    return (
      <LoginView
        t={t}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authLoading={authLoading}
        bannerError={bannerError}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div lang={lang === 'km' ? 'km' : 'en'} className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        isSyncing={isSyncing}
        onSync={() => syncAll(selectedStoreId)}
        totalBagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
            {[
              ['dashboard', LayoutDashboard, t('dashboard')],
              ['stores', Store, t('storesMenu')],
              ['orders', Package, t('orders')],
            ].map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                  activeTab === id ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setStoreModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-4 w-4" />
              {t('addStore')}
            </button>
          )}
        </div>

        {bannerError && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <span>{bannerError}</span>
            <button type="button" onClick={() => setBannerError('')}><X className="h-4 w-4" /></button>
          </div>
        )}
        {bannerSuccess && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <span>{bannerSuccess}</span>
            <button type="button" onClick={() => setBannerSuccess('')}><X className="h-4 w-4" /></button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardTab
            t={t}
            restaurantsCount={restaurants.length}
            totalOrders={totalOrders}
            pendingQueue={pendingQueue}
            grossRevenue={grossRevenue}
            onOpenStoreModal={() => setStoreModalOpen(true)}
            onGoStores={() => setActiveTab('stores')}
            onGoOrders={() => setActiveTab('orders')}
          />
        )}

        {activeTab === 'stores' && (
          <StoresMenuTab
            t={t}
            isAdmin={isAdmin}
            filteredStores={filteredStores}
            selectedStoreId={selectedStoreId}
            onSelectStore={setSelectedStoreId}
            storeSearch={storeSearch}
            setStoreSearch={setStoreSearch}
            onOpenStoreModal={() => setStoreModalOpen(true)}
            onToggleStore={handleToggleStore}
            onDeleteStore={handleDeleteStore}
            selectedStore={selectedStore}
            isStoreOrderable={isStoreOrderable}
            menuItems={menuItems}
            categories={categories}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            dishSearch={dishSearch}
            setDishSearch={setDishSearch}
            filteredDishes={filteredDishes}
            selectedSugarByDish={selectedSugarByDish}
            setSelectedSugarByDish={setSelectedSugarByDish}
            onOpenDishModal={() => setDishModalOpen(true)}
            onAddToBag={handleAddToBag}
            onDeleteDish={handleDeleteDish}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersTab t={t} orders={orders} onOrderStatus={handleOrderStatus} />
        )}
      </main>

      <OrderBagDrawer
        t={t}
        bagOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        bagItems={bagItems}
        totalItems={totalBagCount}
        totalBagCount={totalBagCount}
        uniqueStoresInBag={uniqueStoresInBag}
        uniqueStoreCount={storeFeeCount}
        onClearBag={() => setBagItems([])}
        onRemoveItem={(key) => setBagItems((prev) => prev.filter((i) => i.key !== key))}
        onUpdateQty={handleUpdateQty}
        onChangeSugarInBag={handleChangeSugarInBag}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        onDeliveryAddressChange={setDeliveryAddress}
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        onPhoneNumberChange={setPhoneNumber}
        subtotal={subtotalBag}
        subtotalBag={subtotalBag}
        deliveryFee={deliveryFee}
        totalAmount={totalBagAmount}
        totalBagAmount={totalBagAmount}
        isSubmitting={isPlacingOrder}
        isPlacingOrder={isPlacingOrder}
        onCheckout={handlePlaceOrder}
        onPlaceOrder={handlePlaceOrder}
      />

      <StoreDishModals
        t={t}
        storeModalOpen={storeModalOpen}
        onCloseStoreModal={() => setStoreModalOpen(false)}
        newStore={newStore}
        setNewStore={setNewStore}
        onCreateStore={handleCreateStore}
        dishModalOpen={dishModalOpen}
        onCloseDishModal={() => setDishModalOpen(false)}
        selectedStore={selectedStore}
        newDish={newDish}
        setNewDish={setNewDish}
        onCreateDish={handleCreateDish}
      />
    </div>
  );
}import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Store, Package, Plus, X } from 'lucide-react';
import { BAG_STORAGE_KEY, UI_TEXT } from './i18n/translations';
import {
  buildBagKey,
  isDrinkItem,
  normalizeList,
  readSavedBag,
  toMoney,
} from './utils/helpers';
import Header from './components/Header';
import LoginView from './components/LoginView';
import DashboardTab from './components/DashboardTab';
import StoresMenuTab from './components/StoresMenuTab';
import OrdersTab from './components/OrdersTab';
import OrderBagDrawer from './components/OrderBagDrawer';
import StoreDishModals from './components/StoreDishModals';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const DEFAULT_PHONE = '089 299 456';

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const t = useCallback((key) => UI_TEXT[lang]?.[key] ?? UI_TEXT.en[key] ?? key, [lang]);

  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('token') || localStorage.getItem('auth_token') || '';
    } catch {
      return '';
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('srokbite_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [email, setEmail] = useState('admin@delivery.local');
  const [password, setPassword] = useState('password');
  const [authLoading, setAuthLoading] = useState(false);

  const [restaurants, setRestaurants] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [storeSearch, setStoreSearch] = useState('');
  const [dishSearch, setDishSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedSugarByDish, setSelectedSugarByDish] = useState({});

  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState(readSavedBag);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', address: 'Takhmao', phone: DEFAULT_PHONE, is_active: true });
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [newDish, setNewDish] = useState({ name: '', category: 'Drinks', price: '2.75', description: '', image: '' });

  const [isSyncing, setIsSyncing] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {}
  }, [bagItems]);

  const authHeaders = useMemo(() => {
    const h = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  }, [token]);

  const isAdmin = (user?.role || 'admin').toLowerCase() === 'admin';

  const fetchStores = useCallback(async () => {
    const res = await fetch(`${API_BASE}/restaurants`, { headers: authHeaders });
    if (!res.ok) throw new Error(`Failed to load stores (${res.status})`);
    const list = normalizeList(await res.json());
    setRestaurants(list);
    setSelectedStoreId((prev) => (list.some((r) => r.id === prev) ? prev : list[0]?.id ?? null));
    return list;
  }, [authHeaders]);

  const fetchMenuForStore = useCallback(
    async (storeId) => {
      if (!storeId) return setMenuItems([]);
      const res = await fetch(`${API_BASE}/restaurants/${storeId}/menu-items`, { headers: authHeaders });
      if (!res.ok) throw new Error(`Failed to load menu (${res.status})`);
      setMenuItems(normalizeList(await res.json()));
    },
    [authHeaders]
  );

  const fetchOrders = useCallback(async () => {
    if (!token) return;
    const res = await fetch(`${API_BASE}/orders`, { headers: authHeaders });
    if (res.ok) setOrders(normalizeList(await res.json()));
  }, [authHeaders, token]);

  const syncAll = useCallback(
    async (targetStoreId) => {
      if (!token) return;
      setIsSyncing(true);
      setBannerError('');
      try {
        const list = await fetchStores();
        const idToLoad = targetStoreId ?? selectedStoreId ?? list[0]?.id ?? null;
        await Promise.all([fetchMenuForStore(idToLoad), fetchOrders()]);
      } catch (err) {
        setBannerError(err?.message || 'Sync failed');
      } finally {
        setIsSyncing(false);
      }
    },
    [token, fetchStores, fetchMenuForStore, fetchOrders, selectedStoreId]
  );

  useEffect(() => {
    if (token) syncAll();
  }, [token, syncAll]);

  useEffect(() => {
    if (token && selectedStoreId) {
      fetchMenuForStore(selectedStoreId).catch((err) => setBannerError(err?.message || 'Failed to load menu'));
    }
  }, [token, selectedStoreId, fetchMenuForStore]);

  const handleLogin = async (e, demoEmail, demoPassword) => {
    if (e) e.preventDefault();
    setAuthLoading(true);
    setBannerError('');
    try {
      const targetEmail = demoEmail || email;
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, password: demoPassword || password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Login failed (${res.status})`);
      const nextToken = data.token || data.access_token || '';
      const nextUser = data.user || {
        name: targetEmail.toLowerCase().includes('customer') ? 'Customer Demo' : 'Delivery Admin',
        role: targetEmail.toLowerCase().includes('customer') ? 'customer' : 'admin',
      };
      localStorage.setItem('token', nextToken);
      localStorage.setItem('srokbite_user', JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
    } catch (err) {
      setBannerError(err?.message || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) await fetch(`${API_BASE}/logout`, { method: 'POST', headers: authHeaders });
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('srokbite_user');
    setToken('');
    setUser(null);
  };

  const selectedStore = useMemo(() => restaurants.find((r) => r.id === selectedStoreId) || null, [restaurants, selectedStoreId]);
  const isStoreOrderable = Boolean(selectedStore && (selectedStore.is_active === true || selectedStore.is_active === 1) && menuItems.length > 0);
  const categories = useMemo(() => ['All', ...new Set(menuItems.map((m) => m.category).filter(Boolean))], [menuItems]);
  const filteredStores = useMemo(() => {
    const q = storeSearch.trim().toLowerCase();
    return q ? restaurants.filter((r) => `${r.name || ''} ${r.address || ''} ${r.phone || ''}`.toLowerCase().includes(q)) : restaurants;
  }, [restaurants, storeSearch]);
  const filteredDishes = useMemo(() => {
    const q = dishSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchQ = !q || `${item.name || ''} ${item.description || ''} ${item.category || ''}`.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [menuItems, categoryFilter, dishSearch]);

  const totalOrders = orders.length;
  const pendingQueue = orders.filter((o) => (o.status || 'pending').toLowerCase() === 'pending').length;
  const grossRevenue = orders.reduce((sum, o) => sum + toMoney(o.total_amount ?? o.total ?? 0), 0);
  const totalBagCount = bagItems.reduce((sum, i) => sum + toMoney(i.qty ?? i.quantity ?? 1), 0);
  const subtotalBag = bagItems.reduce(
    (sum, i) => sum + toMoney(i.price ?? i.unit_price ?? 0) * toMoney(i.qty ?? i.quantity ?? 1),
    0
  );
  const uniqueStoresInBag = useMemo(() => {
    const map = new Map();
    bagItems.forEach((i) => map.set(i.restaurantId, i.restaurantName));
    return Array.from(map.entries());
  }, [bagItems]);
  const storeFeeCount = Math.max(uniqueStoresInBag.length, 1);
  const deliveryFee = bagItems.length > 0 ? 1.0 * storeFeeCount : 0;
  const totalBagAmount = subtotalBag + deliveryFee;

  const handleAddToBag = (dish, options = {}) => {
    if (!selectedStore || !isStoreOrderable) return;
    const drink = isDrinkItem(dish.category, dish.name);
    const chosenSugar = drink ? selectedSugarByDish[dish.id] || '100%' : undefined;
    const key = buildBagKey(selectedStore.id, dish.id, chosenSugar);
    setBagItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: toMoney(i.qty ?? i.quantity ?? 1) + 1 } : i
        );
      }
      return [
        ...prev,
        {
          key,
          restaurantId: selectedStore.id,
          restaurantName: selectedStore.name,
          menuItemId: dish.id,
          name: dish.name,
          category: dish.category || (drink ? 'Drinks' : 'Signature'),
          price: toMoney(dish.price),
          qty: 1,
          image: dish.image || dish.image_url || dish.thumbnail || null,
          isDrink: drink,
          sugarLevel: chosenSugar,
        },
      ];
    });
    setBannerError('');
    setBannerSuccess(`${dish.name}${chosenSugar ? ` (${chosenSugar})` : ''} — ${t('addedToBag')}`);
    if (options?.openDrawer === true) {
      setBagOpen(true);
    }
  };

  const handleUpdateQty = (key, nextQty) => {
    if (nextQty <= 0) return setBagItems((prev) => prev.filter((i) => i.key !== key));
    setBagItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: nextQty, quantity: nextQty } : i))
    );
  };

  const handleChangeSugarInBag = (key, nextSugar) => {
    setBagItems((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const nextKey = buildBagKey(target.restaurantId, target.menuItemId, nextSugar);
      if (nextKey === key) return prev;
      const rest = prev.filter((i) => i.key !== key);
      const dup = rest.find((i) => i.key === nextKey);
      if (dup) {
        return rest.map((i) =>
          i.key === nextKey
            ? { ...i, qty: toMoney(i.qty ?? i.quantity ?? 1) + toMoney(target.qty ?? target.quantity ?? 1) }
            : i
        );
      }
      return [...rest, { ...target, key: nextKey, sugarLevel: nextSugar }];
    });
  };

  const handlePlaceOrder = async (checkoutPayload = {}) => {
    const resolvedAddress = (checkoutPayload.deliveryAddress ?? deliveryAddress ?? '').trim();
    const resolvedPhone = (checkoutPayload.phoneNumber ?? phoneNumber ?? '').trim();
    if (bagItems.length === 0 || !resolvedAddress) return;

    setDeliveryAddress(resolvedAddress);
    if (resolvedPhone) setPhoneNumber(resolvedPhone);

    setIsPlacingOrder(true);
    setBannerError('');
    try {
      const byStore = bagItems.reduce((acc, i) => {
        (acc[i.restaurantId] ||= []).push(i);
        return acc;
      }, {});
      const perStoreFee = bagItems.length > 0 ? 1.0 : 0;

      for (const [restaurantId, items] of Object.entries(byStore)) {
        const res = await fetch(`${API_BASE}/orders`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            restaurant_id: Number(restaurantId),
            delivery_address: resolvedAddress,
            phone: resolvedPhone || DEFAULT_PHONE,
            delivery_fee: perStoreFee,
            items: items.map((i) => ({
              restaurant_id: i.restaurantId,
              menu_item_id: i.menuItemId,
              quantity: toMoney(i.qty ?? i.quantity ?? 1),
              sugar_level: i.isDrink ? i.sugarLevel || '100%' : null,
            })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || `Order failed (${res.status})`);
      }
      setBagItems([]);
      setBagOpen(false);
      setBannerSuccess(t('orderPlaced'));
      await fetchOrders();
      setActiveTab('orders');
    } catch (err) {
      setBannerError(err?.message || 'Could not place order');
      throw err;
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/restaurants`, { method: 'POST', headers: authHeaders, body: JSON.stringify(newStore) });
    if (!res.ok) return setBannerError(`Create store failed (${res.status})`);
    setStoreModalOpen(false);
    setNewStore({ name: '', address: 'Takhmao', phone: DEFAULT_PHONE, is_active: true });
    await fetchStores();
    setActiveTab('stores');
  };

  const handleToggleStore = async (store) => {
    const res = await fetch(`${API_BASE}/restaurants/${store.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ is_active: !store.is_active }),
    });
    if (!res.ok) return setBannerError(`Toggle failed (${res.status})`);
    await fetchStores();
  };

  const handleDeleteStore = async (storeId) => {
    const res = await fetch(`${API_BASE}/restaurants/${storeId}`, { method: 'DELETE', headers: authHeaders });
    if (!res.ok) return setBannerError(`Delete failed (${res.status})`);
    if (selectedStoreId === storeId) setSelectedStoreId(null);
    await fetchStores();
  };

  const handleCreateDish = async (e) => {
    e.preventDefault();
    if (!selectedStore) return;
    const res = await fetch(`${API_BASE}/restaurants/${selectedStore.id}/menu-items`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: newDish.name.trim(),
        category: newDish.category.trim() || 'Signature',
        price: toMoney(newDish.price),
        description: newDish.description.trim(),
        image: newDish.image.trim() || null,
        is_available: true,
      }),
    });
    if (!res.ok) return setBannerError(`Add dish failed (${res.status})`);
    setDishModalOpen(false);
    setNewDish({ name: '', category: 'Drinks', price: '2.75', description: '', image: '' });
    await fetchMenuForStore(selectedStore.id);
  };

  const handleDeleteDish = async (dishId) => {
    const res = await fetch(`${API_BASE}/menu-items/${dishId}`, { method: 'DELETE', headers: authHeaders });
    if (!res.ok) return setBannerError(`Delete dish failed (${res.status})`);
    if (selectedStoreId) await fetchMenuForStore(selectedStoreId);
  };

  const handleOrderStatus = async (orderId, status) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return setBannerError(`Status update failed (${res.status})`);
    await fetchOrders();
  };

  if (!token) {
    return (
      <LoginView
        t={t}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authLoading={authLoading}
        bannerError={bannerError}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div lang={lang === 'km' ? 'km' : 'en'} className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        t={t}
        lang={lang}
        setLang={setLang}
        isSyncing={isSyncing}
        onSync={() => syncAll(selectedStoreId)}
        totalBagCount={totalBagCount}
        onOpenBag={() => setBagOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
            {[
              ['dashboard', LayoutDashboard, t('dashboard')],
              ['stores', Store, t('storesMenu')],
              ['orders', Package, t('orders')],
            ].map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                  activeTab === id ? 'bg-slate-950 text-white' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setStoreModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-4 w-4" />
              {t('addStore')}
            </button>
          )}
        </div>

        {bannerError && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <span>{bannerError}</span>
            <button type="button" onClick={() => setBannerError('')}><X className="h-4 w-4" /></button>
          </div>
        )}
        {bannerSuccess && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <span>{bannerSuccess}</span>
            <button type="button" onClick={() => setBannerSuccess('')}><X className="h-4 w-4" /></button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardTab
            t={t}
            restaurantsCount={restaurants.length}
            totalOrders={totalOrders}
            pendingQueue={pendingQueue}
            grossRevenue={grossRevenue}
            onOpenStoreModal={() => setStoreModalOpen(true)}
            onGoStores={() => setActiveTab('stores')}
            onGoOrders={() => setActiveTab('orders')}
          />
        )}

        {activeTab === 'stores' && (
          <StoresMenuTab
            t={t}
            isAdmin={isAdmin}
            filteredStores={filteredStores}
            selectedStoreId={selectedStoreId}
            onSelectStore={setSelectedStoreId}
            storeSearch={storeSearch}
            setStoreSearch={setStoreSearch}
            onOpenStoreModal={() => setStoreModalOpen(true)}
            onToggleStore={handleToggleStore}
            onDeleteStore={handleDeleteStore}
            selectedStore={selectedStore}
            isStoreOrderable={isStoreOrderable}
            menuItems={menuItems}
            categories={categories}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            dishSearch={dishSearch}
            setDishSearch={setDishSearch}
            filteredDishes={filteredDishes}
            selectedSugarByDish={selectedSugarByDish}
            setSelectedSugarByDish={setSelectedSugarByDish}
            onOpenDishModal={() => setDishModalOpen(true)}
            onAddToBag={handleAddToBag}
            onDeleteDish={handleDeleteDish}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersTab t={t} orders={orders} onOrderStatus={handleOrderStatus} />
        )}
      </main>

      <OrderBagDrawer
        t={t}
        bagOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        bagItems={bagItems}
        totalItems={totalBagCount}
        totalBagCount={totalBagCount}
        uniqueStoresInBag={uniqueStoresInBag}
        uniqueStoreCount={storeFeeCount}
        onClearBag={() => setBagItems([])}
        onRemoveItem={(key) => setBagItems((prev) => prev.filter((i) => i.key !== key))}
        onUpdateQty={handleUpdateQty}
        onChangeSugarInBag={handleChangeSugarInBag}
        deliveryAddress={deliveryAddress}
        setDeliveryAddress={setDeliveryAddress}
        onDeliveryAddressChange={setDeliveryAddress}
        phoneNumber={phoneNumber}
        setPhoneNumber={setPhoneNumber}
        onPhoneNumberChange={setPhoneNumber}
        subtotal={subtotalBag}
        subtotalBag={subtotalBag}
        deliveryFee={deliveryFee}
        totalAmount={totalBagAmount}
        totalBagAmount={totalBagAmount}
        isSubmitting={isPlacingOrder}
        isPlacingOrder={isPlacingOrder}
        onCheckout={handlePlaceOrder}
        onPlaceOrder={handlePlaceOrder}
      />

      <StoreDishModals
        t={t}
        storeModalOpen={storeModalOpen}
        onCloseStoreModal={() => setStoreModalOpen(false)}
        newStore={newStore}
        setNewStore={setNewStore}
        onCreateStore={handleCreateStore}
        dishModalOpen={dishModalOpen}
        onCloseDishModal={() => setDishModalOpen(false)}
        selectedStore={selectedStore}
        newDish={newDish}
        setNewDish={setNewDish}
        onCreateDish={handleCreateDish}
      />
    </div>
  );
}
