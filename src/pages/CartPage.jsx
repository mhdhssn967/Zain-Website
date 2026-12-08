import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Package,
  User,
  Edit3,
  Phone,
  MapPin,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';

export default function CartPage() {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  const cart = useStore((s) => s.cart);
  const updateQty = useStore((s) => s.updateQty);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const placeOrder = useStore((s) => s.placeOrder);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerAddress, setCustomerAddress] = useState(user?.address || '');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
    0
  );

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const res = await Swal.fire({
      title: 'Confirm Order?',
      text: `Place Cash on Delivery order for ₹${totalAmount}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#1E4D2B',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Place Order',
    });
    if (!res.isConfirmed) return;

    const order = await placeOrder({
      name: customerName,
      phone: customerPhone,
      address: customerAddress,
    });
    if (order) {
      setPlacedOrder(order);
    }
  };

  if (placedOrder) {
    return (
      <section className="pt-24 pb-16 sm:pt-32 sm:pb-24 min-h-[75vh] bg-[#FAFAF8]">
        <div className="max-w-xl mx-auto px-4 text-center">
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-8 sm:p-10">
            <div className="w-16 h-16 rounded-full bg-[#7AB838]/15 text-[#1E4D2B] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#1E4D2B]/10 text-[#1E4D2B] text-xs font-bold mb-3">
              Order ID: {placedOrder.id}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mb-2">
              Order Placed Successfully!
            </h1>
            <p className="text-sm sm:text-base text-stone-600 mb-8">
              Thank you, {placedOrder.customer.name}. We have received your
              order of {placedOrder.totalItems}{' '}
              {placedOrder.totalItems === 1 ? 'item' : 'items'} and will contact
              you on {placedOrder.customer.phone}.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors shadow-md"
              >
                <Package className="w-4 h-4 text-[#F2B705]" />
                Track Your Order
              </button>
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-stone-800 text-sm font-semibold border border-stone-200 hover:bg-stone-50 transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-24 pb-16 sm:pt-28 sm:pb-24 min-h-[75vh] bg-[#FAFAF8]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4D2B] hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Your Cart ({totalItems})
            </h1>
          </div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-stone-200 text-sm font-semibold text-stone-700 hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B] transition-colors"
          >
            <Package className="w-4 h-4" />
            My Orders
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-12 text-center">
            <ShoppingBag className="w-14 h-14 text-stone-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-stone-900 mb-2">
              Your cart is empty
            </h2>
            <p className="text-sm text-stone-500 mb-6">
              Browse our pure coconut oil, flours, and spices to add items to
              your cart.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items & Amount Container */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 shadow-sm p-4 sm:p-6 space-y-4">
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex gap-4 p-3 rounded-2xl bg-[#FAFAF8] border border-stone-200/60"
                  >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-stone-900 truncate">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-[#7AB838] font-semibold mt-0.5">
                      Pack: {item.size} • ₹{item.product.price ?? 100} each
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center gap-2.5 bg-[#FAFAF8] border border-stone-200 rounded-full px-2.5 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.product.id, item.size, -1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1 text-stone-600 hover:text-[#1E4D2B]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold text-stone-900 min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(item.product.id, item.size, 1)
                          }
                          aria-label="Increase quantity"
                          className="p-1 text-stone-600 hover:text-[#1E4D2B]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.product.id, item.size)
                        }
                        aria-label="Remove item"
                        className="p-2 text-stone-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#FAFAF8] border border-stone-200 p-3.5 space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-stone-600">
                  <span>Payment Method</span>
                  <span className="font-bold text-[#1E4D2B]">Cash on Delivery</span>
                </div>
                <div className="flex items-center justify-between text-base font-extrabold text-stone-900 pt-1.5 border-t border-stone-200">
                  <span>Total Amount</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Delivery Details (No Container) & Place Order */}
            <div className="lg:col-span-5">
              {!user ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#1E4D2B]/10 text-[#1E4D2B] flex items-center justify-center mx-auto mb-3">
                    <User className="w-6 h-6" />
                  </div>
                  <h2 className="text-lg font-extrabold text-stone-900 mb-1.5">
                    Login Required to Order
                  </h2>
                  <p className="text-sm text-stone-600 mb-5">
                    Please sign in with Google or create an account with your
                    phone number and delivery address to place your order.
                  </p>
                  <Link
                    to="/profile?redirect=/cart"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                  >
                    <User className="w-4 h-4 text-[#F2B705]" />
                    Sign In / Create Account
                  </Link>
                </div>
              ) : (
                <>
                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-stone-900">
                      Delivery Details
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1E4D2B] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <p className="font-bold text-stone-900">{customerName}</p>
                    <p className="text-xs text-stone-600 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0" />
                      {customerPhone}
                    </p>
                    <p className="text-xs text-stone-600 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] shrink-0 mt-0.5" />
                      <span>{customerAddress}</span>
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                  >
                    Place Order • ₹{totalAmount}
                  </button>
                </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Delivery Details Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl border border-stone-200/80 shadow-2xl p-6 max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                Edit Delivery Details
              </h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows="3"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="w-full py-3 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors"
            >
              Save Details
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
