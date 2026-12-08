import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Package,
  ShoppingBag,
  Users,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Upload,
  Phone,
  MapPin,
  Clock,
  Menu,
  X,
  Edit3,
  Download,
  ShieldAlert,
  LogOut,
  Lock,
  MessageSquare,
  Mail,
  LayoutDashboard,
  ArrowRight,
  Bell,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, query, where, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getToken } from 'firebase/messaging';
import { auth, db, storage, getMessagingIfSupported } from '../lib/firebase';
import { compressToWebP } from '../lib/imageUtils';
import { useStore, ORDER_STEPS } from '../store/useStore';
import { CATEGORIES } from '../data/products';

export default function AdminPage() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { canInstall, installApp } = usePWAInstall();

  // Admin Auth State (persisted automatically by Firebase Auth)
  const [authLoading, setAuthLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [authError, setAuthError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setAuthLoading(true);
      setAuthError('');
      if (!fbUser) {
        setAdminUser(null);
        setIsAdminVerified(false);
        setAuthLoading(false);
        return;
      }
      setAdminUser(fbUser);
      try {
        const q = query(
          collection(db, 'admins'),
          where('adminId', '==', fbUser.uid)
        );
        const snap = await getDocs(q);
        const docSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        setIsAdminVerified(!snap.empty || docSnap.exists());
      } catch (err) {
        setAuthError(err.message);
        setIsAdminVerified(false);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, adminEmail, adminPassword);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleAdminLogout = async () => {
    await signOut(auth);
  };

  const activeTab = pathname.includes('/admin/orders')
    ? 'orders'
    : pathname.includes('/admin/users')
      ? 'users'
      : pathname.includes('/admin/messages')
        ? 'messages'
        : pathname.includes('/admin/inventory')
          ? 'inventory'
          : 'dashboard';

  const products = useStore((s) => s.products);
  const fetchProducts = useStore((s) => s.fetchProducts);
  const addProduct = useStore((s) => s.addProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);

  const orders = useStore((s) => s.orders);
  const subscribeOrders = useStore((s) => s.subscribeOrders);
  const setOrderStatus = useStore((s) => s.setOrderStatus);
  const setOrderPaid = useStore((s) => s.setOrderPaid);

  const users = useStore((s) => s.users);
  const fetchUsers = useStore((s) => s.fetchUsers);

  const messages = useStore((s) => s.messages);
  const subscribeMessages = useStore((s) => s.subscribeMessages);

  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const prevOrderCountRef = useRef(null);

  const registerFcmToken = async (uid) => {
    try {
      const messaging = await getMessagingIfSupported();
      const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
      if (!messaging || !vapidKey || !uid) return;
      const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: reg,
      });
      if (token) {
        await setDoc(doc(db, 'admins', uid), { fcmToken: token }, { merge: true });
      }
    } catch (err) {
      console.warn('FCM token registration skipped:', err.message);
    }
  };

  const requestNotifPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted' && adminUser?.uid) {
      registerFcmToken(adminUser.uid);
    }
  };

  useEffect(() => {
    if (!isAdminVerified || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted' && adminUser?.uid) {
      registerFcmToken(adminUser.uid);
    } else if (Notification.permission === 'default') {
      Notification.requestPermission().then((perm) => {
        setNotifPermission(perm);
        if (perm === 'granted' && adminUser?.uid) {
          registerFcmToken(adminUser.uid);
        }
      });
    }
  }, [isAdminVerified, adminUser?.uid]);

  useEffect(() => {
    if (!isAdminVerified) return;
    if (prevOrderCountRef.current === null) {
      prevOrderCountRef.current = orders.length;
      return;
    }
    if (orders.length > prevOrderCountRef.current) {
      const latest = orders[0];
      if (notifPermission === 'granted') {
        const title = `New Order: ${latest.id}`;
        const options = {
          body: `${latest.customer?.name || 'Customer'} • ₹${latest.totalAmount ?? 0}`,
          icon: '/icon.webp',
        };
        try {
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready
              .then((reg) => reg.showNotification(title, options))
              .catch(() => {});
          } else {
            new Notification(title, options);
          }
        } catch {
          // Ignore notification constructor errors on mobile browsers
        }
      }
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'info',
        title: `New Order ${latest.id}!`,
        text: `${latest.customer?.name || 'Customer'} • ₹${latest.totalAmount ?? 0}`,
        showConfirmButton: false,
        timer: 4000,
      });
    }
    prevOrderCountRef.current = orders.length;
  }, [orders, isAdminVerified, notifPermission]);

  useEffect(() => {
    if (!isAdminVerified) return;
    fetchProducts();
    fetchUsers();
    const unsubOrders = subscribeOrders();
    const unsubMessages = subscribeMessages();
    return () => {
      unsubOrders?.();
      unsubMessages?.();
    };
  }, [isAdminVerified, fetchProducts, fetchUsers, subscribeOrders, subscribeMessages]);

  // Add / Edit Product Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState(CATEGORIES[1]);
  const [prodBadge, setProdBadge] = useState('');
  const [prodPrice, setProdPrice] = useState(120);
  const [prodDesc, setProdDesc] = useState('');
  const [prodSizes, setProdSizes] = useState('500 g');
  const [prodStock, setProdStock] = useState(50);
  const [prodInStock, setProdInStock] = useState(true);
  const [prodImageFile, setProdImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Orders Filter State
  const [orderFilter, setOrderFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProdImageFile(file);
    }
  };

  const resetForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory(CATEGORIES[1]);
    setProdBadge('');
    setProdPrice(120);
    setProdDesc('');
    setProdSizes('500 g');
    setProdStock(50);
    setProdInStock(true);
    setProdImageFile(null);
    setExistingImage('');
    setShowAddForm(false);
  };

  const startEditProduct = (product) => {
    setEditingProductId(product.id);
    setProdName(product.name || '');
    setProdCategory(product.category || CATEGORIES[1]);
    setProdBadge(product.badge || '');
    setProdPrice(product.price ?? 120);
    setProdDesc(product.description || product.shortDesc || '');
    setProdSizes((product.sizes || ['500 g']).join(', '));
    setProdStock(product.stockQty ?? 50);
    setProdInStock(product.inStock !== false);
    setProdImageFile(null);
    setExistingImage(product.image || '');
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let imageUrl = existingImage;
      if (prodImageFile) {
        const webpBlob = await compressToWebP(prodImageFile, 1000, 0.82);
        const safeName = prodName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const storageRef = ref(storage, `products/${Date.now()}-${safeName}.webp`);
        await uploadBytes(storageRef, webpBlob, { contentType: 'image/webp' });
        imageUrl = await getDownloadURL(storageRef);
      }

      const sizesArray = [prodSizes.trim() || '500 g'];

      const payload = {
        name: prodName,
        category: prodCategory,
        badge: prodBadge,
        price: Number(prodPrice) || 0,
        shortDesc: prodDesc,
        description: prodDesc,
        sizes: sizesArray.length > 0 ? sizesArray : ['500 g'],
        stockQty: Number(prodStock) || 0,
        inStock: prodInStock,
        image: imageUrl,
      };

      if (editingProductId) {
        await updateProduct(editingProductId, payload);
        resetForm();
        Swal.fire({
          icon: 'success',
          title: 'Product Updated',
          text: `${payload.name} has been updated.`,
          confirmButtonColor: '#1E4D2B',
          timer: 2000,
        });
      } else {
        await addProduct(payload);
        resetForm();
        Swal.fire({
          icon: 'success',
          title: 'Product Added',
          text: `${payload.name} has been added to inventory.`,
          confirmButtonColor: '#1E4D2B',
          timer: 2000,
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    const res = await Swal.fire({
      title: 'Delete Product?',
      text: `Are you sure you want to delete "${product.name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it',
    });
    if (res.isConfirmed) {
      await deleteProduct(product.id);
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: `${product.name} has been removed.`,
        confirmButtonColor: '#1E4D2B',
        timer: 1800,
      });
    }
  };

  const handleOrderStatusChange = async (order, nextIndex) => {
    const nextStatus = ORDER_STEPS[nextIndex];
    const isDelivering = nextIndex === ORDER_STEPS.length - 1;

    if (isDelivering && !order.isPaid) {
      const res = await Swal.fire({
        title: 'Mark as Delivered & Paid?',
        text: `Order ${order.id} is currently Unpaid. Has the Cash on Delivery payment (₹${order.totalAmount ?? 0}) been received?`,
        icon: 'question',
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonColor: '#1E4D2B',
        denyButtonColor: '#d97706',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, Mark Paid',
        denyButtonText: 'Delivered (Unpaid)',
      });
      if (res.isConfirmed) {
        await setOrderStatus(order.id, nextIndex);
        await setOrderPaid(order.id, true);
        Swal.fire({
          icon: 'success',
          title: 'Delivered & Paid',
          text: `${order.id} is marked as Delivered and Paid.`,
          confirmButtonColor: '#1E4D2B',
          timer: 1800,
        });
      } else if (res.isDenied) {
        await setOrderStatus(order.id, nextIndex);
        Swal.fire({
          icon: 'info',
          title: 'Marked Delivered (Unpaid)',
          text: `${order.id} is Delivered but still Unpaid.`,
          confirmButtonColor: '#1E4D2B',
          timer: 1800,
        });
      }
      return;
    }

    const res = await Swal.fire({
      title: 'Update Order Status?',
      text: `Change ${order.id} status to "${nextStatus}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1E4D2B',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, update',
    });
    if (res.isConfirmed) {
      await setOrderStatus(order.id, nextIndex);
      Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `${order.id} is now ${nextStatus}.`,
        confirmButtonColor: '#1E4D2B',
        timer: 1800,
      });
    }
  };

  const handleMarkPaid = async (order) => {
    const res = await Swal.fire({
      title: 'Mark Order as Paid?',
      text: `Confirm payment of ₹${order.totalAmount ?? 0} received for ${order.id}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1E4D2B',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Mark Paid',
    });
    if (res.isConfirmed) {
      await setOrderPaid(order.id, true);
      Swal.fire({
        icon: 'success',
        title: 'Marked as Paid',
        confirmButtonColor: '#1E4D2B',
        timer: 1500,
      });
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      orderFilter === 'All' || order.status === orderFilter;
    const q = orderSearch.toLowerCase();
    const matchesSearch =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.customer?.name?.toLowerCase().includes(q) ||
      order.customer?.phone?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  if (authLoading) {
    return (
      <section className="pt-28 pb-16 min-h-[80vh] bg-[#FAFAF8] flex items-center justify-center">
        <p className="text-sm font-semibold text-stone-500">
          Verifying admin access...
        </p>
      </section>
    );
  }

  if (!adminUser) {
    return (
      <section className="pt-28 pb-16 min-h-[80vh] bg-[#FAFAF8] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1E4D2B]/10 text-[#1E4D2B] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 mb-2">
            Admin Portal Login
          </h1>
          <p className="text-sm text-stone-600 mb-6">
            Sign in with your authorized admin email and password.
          </p>
          {authError && (
            <p className="text-xs text-red-600 mb-4">{authError}</p>
          )}
          <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@zainfoods.in"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
            >
              Sign In
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (!isAdminVerified) {
    return (
      <section className="pt-28 pb-16 min-h-[80vh] bg-[#FAFAF8] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-stone-900 mb-2">
            Access Denied
          </h1>
          <p className="text-sm text-stone-600 mb-3">
            Your account ({adminUser.email}) is not listed in the{' '}
            <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">
              admins
            </code>{' '}
            collection.
          </p>
          <p className="text-xs text-stone-400 mb-4 break-all">
            UID: {adminUser.uid}
          </p>
          {authError && (
            <p className="text-xs text-red-600 bg-red-50 rounded-xl p-2.5 mb-4">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={handleAdminLogout}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-stone-100 text-stone-800 text-sm font-semibold hover:bg-stone-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out / Switch Account
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-24 pb-16 sm:pt-28 sm:pb-24 min-h-[80vh] bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Hamburger Menu */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="p-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B] shadow-sm transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#7AB838] mb-0.5">
                Admin Dashboard
              </span>
              <h1 className="text-xl sm:text-3xl font-extrabold text-stone-900 capitalize">
                {activeTab}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {notifPermission !== 'granted' && typeof Notification !== 'undefined' && (
              <button
                type="button"
                onClick={requestNotifPermission}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-stone-200 text-stone-700 text-xs sm:text-sm font-semibold hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B] shadow-sm transition-all"
              >
                <Bell className="w-4 h-4 text-[#1E4D2B]" />
                <span className="hidden sm:inline">Enable Alerts</span>
              </button>
            )}
            {canInstall && (
              <button
                type="button"
                onClick={installApp}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2B705] text-[#1E4D2B] text-xs sm:text-sm font-bold hover:brightness-95 transition-all shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Install Admin App</span>
              </button>
            )}
          </div>
        </div>

        {/* Slide-Over Side Panel */}
        <div
          className={`fixed inset-0 z-[60] flex bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
            sidebarOpen
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className={`w-72 bg-white h-full shadow-2xl p-6 flex flex-col justify-between transform transition-transform duration-300 ease-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-stone-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#7AB838]">
                      Zain Admin
                    </p>
                    <h2 className="text-lg font-extrabold text-stone-900">
                      Navigation
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close admin menu"
                    className="p-2 rounded-full text-stone-500 hover:bg-stone-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 space-y-2">
                  <NavLink
                    to="/admin/dashboard"
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive
                        ? 'bg-[#1E4D2B] text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </span>
                  </NavLink>

                  <NavLink
                    to="/admin/inventory"
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive
                        ? 'bg-[#1E4D2B] text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <ShoppingBag className="w-4 h-4" />
                      Inventory
                    </span>
                    <span className="text-xs opacity-80">{products.length}</span>
                  </NavLink>

                  <NavLink
                    to="/admin/orders"
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive
                        ? 'bg-[#1E4D2B] text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Package className="w-4 h-4" />
                      Orders
                    </span>
                    <span className="text-xs opacity-80">{orders.length}</span>
                  </NavLink>

                  <NavLink
                    to="/admin/users"
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive
                        ? 'bg-[#1E4D2B] text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Users className="w-4 h-4" />
                      Users
                    </span>
                    <span className="text-xs opacity-80">{users.length}</span>
                  </NavLink>

                  <NavLink
                    to="/admin/messages"
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${isActive
                        ? 'bg-[#1E4D2B] text-white'
                        : 'text-stone-700 hover:bg-stone-100'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <MessageSquare className="w-4 h-4" />
                      Messages
                    </span>
                    <span className="text-xs opacity-80">{messages.length}</span>
                  </NavLink>
                </nav>
              </div>
            </aside>
          </div>

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Compact Pastel KPI Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-900">
                <span className="text-xs font-semibold">Total Products</span>
                <span className="text-sm font-extrabold">{products.length}</span>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200/70 text-amber-900">
                <span className="text-xs font-semibold">Total Orders</span>
                <span className="text-sm font-extrabold">{orders.length}</span>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 border border-sky-200/70 text-sky-900">
                <span className="text-xs font-semibold">Orders This Week</span>
                <span className="text-sm font-extrabold">
                  {
                    orders.filter(
                      (o) =>
                        Date.now() - new Date(o.createdAt).getTime() <=
                        7 * 24 * 60 * 60 * 1000
                    ).length
                  }
                </span>
              </div>
            </div>

            {/* Recent Orders (Latest 4) */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-stone-900">
                  Recent Orders
                </h2>
                <NavLink
                  to="/admin/orders"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E4D2B] hover:underline"
                >
                  View All Orders
                  <ArrowRight className="w-3.5 h-3.5" />
                </NavLink>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-stone-500 py-4">No orders yet.</p>
              ) : (
                <div className="divide-y divide-stone-100">
                  {orders.slice(0, 4).map((order) => (
                    <div
                      key={order.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-stone-900">
                          {order.id} • {order.customer?.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#1E4D2B]">
                          ₹{order.totalAmount ?? 0}
                        </p>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F2B705]/20 text-[#1E4D2B] text-[11px] font-bold">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory Preview (5-6 Products) */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-extrabold text-stone-900">
                  Inventory
                </h2>
                <NavLink
                  to="/admin/inventory"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E4D2B] text-white text-xs font-bold hover:bg-[#15381F] transition-colors"
                >
                  Manage Inventory
                  <ArrowRight className="w-3.5 h-3.5" />
                </NavLink>
              </div>
              {products.length === 0 ? (
                <p className="text-sm text-stone-500 py-4">No products listed.</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {products.slice(0, 6).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAFAF8] border border-stone-200/60"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-stone-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          ₹{product.price ?? 0} •{' '}
                          {product.inStock !== false ? 'In Stock' : 'Out of Stock'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => (showAddForm ? resetForm() : setShowAddForm(true))}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 text-[#F2B705]" />
                {showAddForm ? 'Close Form' : 'Add New Product'}
              </button>
            </div>

            {showAddForm && (
              <div
                className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
                onClick={resetForm}
              >
                <form
                  onSubmit={handleAddProduct}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-3xl border border-stone-200/80 shadow-2xl p-5 sm:p-7 space-y-4 max-w-2xl w-full max-h-[75vh] overflow-y-auto relative"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-stone-900">
                      {editingProductId ? 'Edit Product' : 'Add Product to Inventory'}
                    </h2>
                    <button
                      type="button"
                      onClick={resetForm}
                      aria-label="Close modal"
                      className="p-2 rounded-full text-stone-500 hover:bg-stone-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="e.g. Zain Virgin Coconut Oil"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Category *
                      </label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      >
                        {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Name Tag / Badge
                      </label>
                      <input
                        type="text"
                        value={prodBadge}
                        onChange={(e) => setProdBadge(e.target.value)}
                        placeholder="e.g. Bestseller, Organic"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Weights / Amounts (comma-separated) *
                      </label>
                      <input
                        type="text"
                        required
                        value={prodSizes}
                        onChange={(e) => setProdSizes(e.target.value)}
                        placeholder="e.g. 500 ml, 1 L, 2 L"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Stock Quantity
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">
                        Product Image
                      </label>
                      <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl border border-dashed border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer">
                        <Upload className="w-4 h-4 text-[#1E4D2B]" />
                        {prodImageFile ? prodImageFile.name : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Description *
                    </label>
                    <textarea
                      rows="2"
                      required
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Short description of the product..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prodInStock}
                        onChange={(e) => setProdInStock(e.target.checked)}
                        className="w-4 h-4 accent-[#1E4D2B]"
                      />
                      Available in Stock
                    </label>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-7 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors disabled:opacity-60"
                    >
                      {isSaving ? 'Compressing & Saving...' : 'Save Product'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Inventory List */}
            {products.length === 0 ? (
              <div
                onClick={() => setShowAddForm(true)}
                className="cursor-pointer bg-white rounded-3xl border border-dashed border-stone-300 p-12 text-center hover:border-[#1E4D2B] transition-colors"
              >
                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="text-base font-bold text-stone-800 mb-1">
                  No products listed
                </p>
                <p className="text-sm text-[#1E4D2B] font-semibold">
                  Click to add product
                </p>
              </div>
            ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => startEditProduct(product)}
                  className="cursor-pointer bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm hover:border-[#1E4D2B]/40 transition-colors flex gap-4"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-stone-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-stone-900 truncate">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditProduct(product);
                          }}
                          aria-label="Edit product"
                          className="p-1 text-stone-400 hover:text-[#1E4D2B] transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProduct(product);
                          }}
                          aria-label="Delete product"
                          className="p-1 text-stone-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#7AB838] font-semibold">
                      {product.category}
                    </p>
                    <p className="text-xs text-stone-500 mt-1 truncate">
                      ₹{product.price ?? 100} • {product.sizes.join(', ')} • Stock: {product.stockQty ?? 50}
                    </p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateProduct(product.id, {
                            inStock: !product.inStock,
                          });
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${product.inStock !== false
                          ? 'bg-[#7AB838]/15 text-[#1E4D2B]'
                          : 'bg-red-50 text-red-600'
                          }`}
                      >
                        {product.inStock !== false ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            In Stock
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            Out of Stock
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                {['All', ...ORDER_STEPS].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderFilter(status)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${orderFilter === status
                      ? 'bg-[#1E4D2B] text-white'
                      : 'bg-white text-stone-600 border border-stone-200 hover:border-[#1E4D2B]/40'
                      }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID, name, phone..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-stone-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center">
                <Package className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="text-stone-600 font-medium">No orders found.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* New / Unconfirmed Orders Section */}
                {filteredOrders.some((o) => o.statusIndex === 0) && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                      <h2 className="text-base font-extrabold text-stone-900">
                        New Orders (Unconfirmed)
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                        {filteredOrders.filter((o) => o.statusIndex === 0).length}
                      </span>
                    </div>
                    <div className="space-y-4">
                      {filteredOrders
                        .filter((o) => o.statusIndex === 0)
                        .map((order) => (
                          <div
                            key={order.id}
                            className="bg-amber-50/40 rounded-3xl border-2 border-amber-300 shadow-sm p-5 sm:p-6"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-amber-200/60">
                              <div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <span className="text-base font-extrabold text-stone-900">
                                    {order.id}
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-xs font-bold">
                                    New • {order.status}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                      order.isPaid
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-red-50 text-red-600'
                                    }`}
                                  >
                                    {order.isPaid ? 'Paid' : 'Unpaid'}
                                  </span>
                                </div>
                                <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {new Date(order.createdAt).toLocaleString()}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleOrderStatusChange(order, 1)}
                                  className="px-4 py-1.5 rounded-full bg-[#1E4D2B] text-white text-xs font-bold hover:bg-[#15381F] transition-colors shadow-sm"
                                >
                                  Confirm Order
                                </button>
                                <select
                                  value={order.statusIndex}
                                  onChange={(e) =>
                                    handleOrderStatusChange(order, Number(e.target.value))
                                  }
                                  className="px-3 py-1.5 rounded-full border border-stone-200 text-xs font-bold text-[#1E4D2B] bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20"
                                >
                                  {ORDER_STEPS.map((step, idx) => (
                                    <option key={step} value={idx}>
                                      {step}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="pt-4 grid sm:grid-cols-12 gap-4">
                              <div className="sm:col-span-7 space-y-2">
                                {order.items.map((item) => (
                                  <div
                                    key={`${item.product.id}-${item.size}`}
                                    className="flex items-center gap-3 text-sm"
                                  >
                                    <img
                                      src={item.product.image}
                                      alt={item.product.name}
                                      className="w-10 h-10 rounded-lg object-cover shrink-0"
                                    />
                                    <div>
                                      <p className="font-bold text-stone-900">
                                        {item.product.name}
                                      </p>
                                      <p className="text-xs text-stone-500">
                                        {item.size} × {item.quantity}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="sm:col-span-5 bg-white/80 rounded-2xl p-3.5 text-xs text-stone-600 space-y-1.5">
                                <p className="font-bold text-stone-900 text-sm">
                                  {order.customer?.name}
                                </p>
                                <p className="flex items-center gap-1.5">
                                  <Phone className="w-3.5 h-3.5 text-[#1E4D2B]" />
                                  {order.customer?.phone}
                                </p>
                                <p className="flex items-start gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0 mt-0.5" />
                                  <span>{order.customer?.address}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Confirmed & Other Orders */}
                {filteredOrders.some((o) => o.statusIndex > 0) && (
                  <div className="space-y-4">
                    <h2 className="text-base font-extrabold text-stone-900">
                      Confirmed &amp; Processed Orders
                    </h2>
                    <div className="space-y-4">
                      {filteredOrders
                        .filter((o) => o.statusIndex > 0)
                        .map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-100">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-base font-extrabold text-stone-900">
                            {order.id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F2B705]/20 text-[#1E4D2B] text-xs font-bold">
                            {order.status}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              order.isPaid
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {!order.isPaid && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(order)}
                            className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                        <label className="text-xs font-semibold text-stone-500">
                          Status:
                        </label>
                        <select
                          value={order.statusIndex}
                          onChange={(e) =>
                            handleOrderStatusChange(order, Number(e.target.value))
                          }
                          className="px-3 py-1.5 rounded-full border border-stone-200 text-xs font-bold text-[#1E4D2B] bg-[#FAFAF8] focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20"
                        >
                          {ORDER_STEPS.map((step, idx) => (
                            <option key={step} value={idx}>
                              {step}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 grid sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-7 space-y-2">
                        {order.items.map((item) => (
                          <div
                            key={`${item.product.id}-${item.size}`}
                            className="flex items-center gap-3 text-sm"
                          >
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div>
                              <p className="font-bold text-stone-900">
                                {item.product.name}
                              </p>
                              <p className="text-xs text-stone-500">
                                {item.size} × {item.quantity}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="sm:col-span-5 bg-[#FAFAF8] rounded-2xl p-3.5 text-xs text-stone-600 space-y-1.5">
                        <p className="font-bold text-stone-900 text-sm">
                          {order.customer?.name}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#1E4D2B]" />
                          {order.customer?.phone}
                        </p>
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0 mt-0.5" />
                          <span>{order.customer?.address}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div>
            {users.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center">
                <Users className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="text-stone-600 font-medium">
                  No registered users yet.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-stone-900">
                        {u.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1E4D2B]/10 text-[#1E4D2B] text-xs font-semibold">
                        {u.provider === 'google' ? 'Google' : 'Account'}
                      </span>
                    </div>
                    {u.email && (
                      <p className="text-xs text-stone-500">{u.email}</p>
                    )}
                    <p className="text-xs text-stone-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#1E4D2B]" />
                      {u.phone}
                    </p>
                    <p className="text-xs text-stone-700 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0 mt-0.5" />
                      <span>{u.address}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div>
            {messages.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200/80 p-12 text-center">
                <MessageSquare className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <p className="text-stone-600 font-medium">
                  No contact messages yet.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-stone-900">
                        {m.name}
                      </h3>
                      <span className="text-[11px] text-stone-400">
                        {new Date(m.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-stone-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#1E4D2B]" />
                      {m.phone}
                    </p>
                    <p className="text-xs text-stone-700 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#1E4D2B]" />
                      {m.email}
                    </p>
                    <p className="text-sm text-stone-600 bg-[#FAFAF8] rounded-xl p-3 border border-stone-100">
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
