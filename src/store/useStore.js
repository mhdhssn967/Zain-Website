import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export const ORDER_STEPS = [
  'Order Placed',
  'Confirmed',
  'Packed',
  'Out for Delivery',
  'Delivered',
];

export const useStore = create(
  persist(
    (set, get) => ({
      user: null,
      users: [],
      products: [],
      cart: [],
      orders: [],
      messages: [],

      // Auth & Users
      loginWithGoogle: async ({ uid, name, email, phone, address }) => {
        const newUser = {
          id: uid || `USR-${Date.now()}`,
          name: name || 'Zain User',
          email: email || '',
          phone,
          address,
          provider: 'google',
          createdAt: new Date().toISOString(),
        };
        set((state) => {
          const exists = state.users.some((u) => u.id === newUser.id || u.phone === phone);
          return {
            user: newUser,
            users: exists
              ? state.users.map((u) => (u.id === newUser.id || u.phone === phone ? newUser : u))
              : [newUser, ...state.users],
          };
        });
        try {
          await setDoc(doc(db, 'users', newUser.id), newUser, { merge: true });
        } catch (err) {
          console.warn('Firestore user save skipped:', err.message);
        }
      },

      createAccount: async ({ uid, name, email, phone, address }) => {
        const newUser = {
          id: uid || `USR-${Date.now()}`,
          name,
          email: email || '',
          phone,
          address,
          provider: 'account',
          createdAt: new Date().toISOString(),
        };
        set((state) => {
          const exists = state.users.some((u) => u.phone === phone);
          return {
            user: newUser,
            users: exists
              ? state.users.map((u) => (u.phone === phone ? newUser : u))
              : [newUser, ...state.users],
          };
        });
        try {
          await setDoc(doc(db, 'users', newUser.id), newUser, { merge: true });
        } catch (err) {
          console.warn('Firestore user save skipped:', err.message);
        }
      },

      updateProfile: async ({ name, phone, address }) => {
        const current = get().user;
        if (!current) return;
        const updated = {
          ...current,
          name: name ?? current.name,
          phone: phone ?? current.phone,
          address: address ?? current.address,
        };
        set((state) => ({
          user: updated,
          users: state.users.map((u) => (u.id === current.id ? updated : u)),
        }));
        try {
          await setDoc(doc(db, 'users', updated.id), updated, { merge: true });
        } catch (err) {
          console.warn('Firestore profile update skipped:', err.message);
        }
      },

      logout: () => set({ user: null }),

      fetchUsers: async () => {
        try {
          const snap = await getDocs(collection(db, 'users'));
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            set({ users: list });
          }
        } catch (err) {
          console.warn('Firestore fetchUsers skipped:', err.message);
        }
      },

      // Inventory / Products
      fetchProducts: async () => {
        try {
          const snap = await getDocs(collection(db, 'products'));
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          set({ products: list });
        } catch (err) {
          console.warn('Firestore fetchProducts skipped:', err.message);
        }
      },

      addProduct: async (product) => {
        const newProd = {
          ...product,
          id: `prod-${Date.now()}`,
          price: Number(product.price) || 0,
        };
        set((state) => ({
          products: [newProd, ...state.products],
        }));
        try {
          await setDoc(doc(db, 'products', newProd.id), newProd);
        } catch (err) {
          console.warn('Firestore addProduct skipped:', err.message);
        }
      },

      updateProduct: async (id, updates) => {
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }));
        try {
          await updateDoc(doc(db, 'products', id), updates);
        } catch (err) {
          console.warn('Firestore updateProduct skipped:', err.message);
        }
      },

      deleteProduct: async (id) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
        try {
          await deleteDoc(doc(db, 'products', id));
        } catch (err) {
          console.warn('Firestore deleteProduct skipped:', err.message);
        }
      },

      // Cart
      addToCart: (product, size) =>
        set((state) => {
          const existing = state.cart.find(
            (item) => item.product.id === product.id && item.size === size
          );
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id && item.size === size
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return {
            cart: [...state.cart, { product, size, quantity: 1 }],
          };
        }),

      updateQty: (productId, size, delta) =>
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.product.id === productId && item.size === size
                ? { ...item, quantity: item.quantity + delta }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      removeFromCart: (productId, size) =>
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.product.id === productId && item.size === size)
          ),
        })),

      clearCart: () => set({ cart: [] }),

      // Orders
      subscribeOrders: (userId) => {
        try {
          const q = userId
            ? query(collection(db, 'orders'), where('userId', '==', userId))
            : query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
          return onSnapshot(
            q,
            (snap) => {
              const list = snap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
              set({ orders: list });
            },
            (err) => console.warn('Firestore subscribeOrders skipped:', err.message)
          );
        } catch (err) {
          console.warn('Firestore subscribeOrders skipped:', err.message);
          return () => {};
        }
      },

      fetchOrders: async () => {
        try {
          const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
          const snap = await getDocs(q);
          if (!snap.empty) {
            const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            set({ orders: list });
          }
        } catch (err) {
          console.warn('Firestore fetchOrders skipped:', err.message);
        }
      },

      placeOrder: async (customer) => {
        const { cart, user } = get();
        if (cart.length === 0) return null;

        const totalAmount = cart.reduce(
          (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
          0
        );

        const newOrder = {
          id: `ZAIN-${Math.floor(1000 + Math.random() * 9000)}`,
          userId: user?.id || '',
          createdAt: new Date().toISOString(),
          statusIndex: 0,
          status: ORDER_STEPS[0],
          paymentMethod: 'Cash on Delivery',
          isPaid: false,
          totalAmount,
          items: cart,
          totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
          customer,
        };

        set((state) => ({
          orders: [newOrder, ...state.orders],
          cart: [],
        }));

        try {
          await setDoc(doc(db, 'orders', newOrder.id), newOrder);
        } catch (err) {
          console.warn('Firestore placeOrder skipped:', err.message);
        }

        return newOrder;
      },

      setOrderStatus: async (orderId, statusIndex) => {
        const nextStatus = ORDER_STEPS[statusIndex] || ORDER_STEPS[0];
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId
              ? {
                  ...order,
                  statusIndex,
                  status: nextStatus,
                }
              : order
          ),
        }));
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            statusIndex,
            status: nextStatus,
          });
        } catch (err) {
          console.warn('Firestore setOrderStatus skipped:', err.message);
        }
      },

      setOrderPaid: async (orderId, isPaid) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, isPaid } : order
          ),
        }));
        try {
          await updateDoc(doc(db, 'orders', orderId), { isPaid });
        } catch (err) {
          console.warn('Firestore setOrderPaid skipped:', err.message);
        }
      },

      deleteOrder: async (orderId) => {
        set((state) => ({
          orders: state.orders.filter((order) => order.id !== orderId),
        }));
        try {
          await deleteDoc(doc(db, 'orders', orderId));
        } catch (err) {
          console.warn('Firestore deleteOrder skipped:', err.message);
        }
      },

      // Contact Messages
      subscribeMessages: () => {
        try {
          const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
          return onSnapshot(
            q,
            (snap) => {
              const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
              set({ messages: list });
            },
            (err) => console.warn('Firestore subscribeMessages skipped:', err.message)
          );
        } catch (err) {
          console.warn('Firestore subscribeMessages skipped:', err.message);
          return () => {};
        }
      },

      addMessage: async ({ name, phone, email, message }) => {
        const newMsg = {
          id: `MSG-${Date.now()}`,
          name,
          phone,
          email,
          message,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          messages: [newMsg, ...state.messages],
        }));
        try {
          await setDoc(doc(db, 'messages', newMsg.id), newMsg);
        } catch (err) {
          console.warn('Firestore addMessage skipped:', err.message);
        }
      },
    }),
    {
      name: 'zain-store',
    }
  )
);
