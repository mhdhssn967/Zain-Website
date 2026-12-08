import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Package,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useStore, ORDER_STEPS } from '../store/useStore';

export default function OrdersPage() {
  const user = useStore((s) => s.user);
  const allOrders = useStore((s) => s.orders);
  const subscribeOrders = useStore((s) => s.subscribeOrders);
  const deleteOrder = useStore((s) => s.deleteOrder);

  useEffect(() => {
    if (!user?.id) return;
    const unsub = subscribeOrders(user.id);
    return () => unsub?.();
  }, [user?.id, subscribeOrders]);

  const orders = user?.id
    ? allOrders.filter((o) => o.userId === user.id)
    : [];

  const handleDeleteOrder = async (order) => {
    const res = await Swal.fire({
      title: 'Cancel & Delete Order?',
      text: `Are you sure you want to cancel order ${order.id}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, cancel order',
    });
    if (res.isConfirmed) {
      await deleteOrder(order.id);
      Swal.fire({
        icon: 'success',
        title: 'Order Cancelled',
        text: `Order ${order.id} has been removed.`,
        confirmButtonColor: '#1E4D2B',
        timer: 1800,
      });
    }
  };

  return (
    <section className="pt-24 pb-16 sm:pt-28 sm:pb-24 min-h-[75vh] bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4D2B] hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Orders &amp; Tracking
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Track your active orders and view your order history.
            </p>
          </div>
          <Link
            to="/cart"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4 text-[#F2B705]" />
            Go to Cart
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-12 text-center">
            <Package className="w-14 h-14 text-stone-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-stone-900 mb-2">
              No orders yet
            </h2>
            <p className="text-sm text-stone-500 mb-6">
              Once you place an order from your cart, you can track its live
              status and history right here.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const isDelivered =
                order.statusIndex >= ORDER_STEPS.length - 1;
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-5 sm:p-7"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-base sm:text-lg font-extrabold text-stone-900">
                          {order.id}
                        </span>
                        <span
                          className={`px-3 py-0.5 rounded-full text-xs font-bold ${isDelivered
                            ? 'bg-[#7AB838]/15 text-[#1E4D2B]'
                            : 'bg-[#F2B705]/20 text-[#1E4D2B]'
                            }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-base font-extrabold text-[#1E4D2B]">
                          ₹{order.totalAmount ?? 0}
                        </p>
                        <p className="text-[11px] font-semibold text-stone-500">
                          {order.paymentMethod || 'Cash on Delivery'} •{' '}
                          <span
                            className={
                              order.isPaid ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'
                            }
                          >
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                        </p>
                      </div>
                      {order.statusIndex < 3 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order)}
                          aria-label="Cancel order"
                          className="p-2 rounded-full text-red-500 hover:bg-red-50 transition-colors"
                          title="Cancel Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tracking Progress */}
                  <div className="py-5 border-b border-stone-100">
                    <div className="grid grid-cols-5 gap-1 sm:gap-2">
                      {ORDER_STEPS.map((step, idx) => {
                        const completed = idx <= order.statusIndex;
                        return (
                          <div key={step} className="text-center">
                            <div className="flex items-center justify-center mb-1.5">
                              <div
                                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${completed
                                  ? 'bg-[#1E4D2B] text-white'
                                  : 'bg-stone-100 text-stone-400'
                                  }`}
                              >
                                {completed ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#F2B705]" />
                                ) : (
                                  idx + 1
                                )}
                              </div>
                            </div>
                            <p
                              className={`text-[10px] sm:text-xs font-semibold leading-tight ${completed ? 'text-stone-900' : 'text-stone-400'
                                }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order Items & Delivery Info */}
                  <div className="pt-4 grid sm:grid-cols-12 gap-5">
                    <div className="sm:col-span-7 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                        Items ({order.totalItems})
                      </p>
                      {order.items.map((item) => (
                        <div
                          key={`${item.product.id}-${item.size}`}
                          className="flex items-center gap-3"
                        >
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-stone-900 truncate">
                              {item.product.name}
                            </p>
                            <p className="text-xs text-stone-500">
                              {item.size} × {item.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="sm:col-span-5 bg-[#FAFAF8] rounded-2xl p-4 space-y-2 text-xs text-stone-600">
                      <p className="font-bold uppercase tracking-wider text-stone-400">
                        Delivery To
                      </p>
                      <p className="text-sm font-bold text-stone-900">
                        {order.customer.name}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#1E4D2B]" />
                        {order.customer.phone}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0 mt-0.5" />
                        <span>{order.customer.address}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
