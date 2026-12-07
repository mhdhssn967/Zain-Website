import { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onClearCart,
}) {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  if (!isOpen) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setOrderPlaced(true);
    onClearCart();
  };

  const handleClose = () => {
    setOrderPlaced(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#1E4D2B]" />
            <h2 className="text-lg font-extrabold text-stone-900">
              Your Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="p-2 rounded-full text-stone-500 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {orderPlaced ? (
            <div className="text-center py-14">
              <div className="w-16 h-16 rounded-full bg-[#7AB838]/15 text-[#1E4D2B] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-extrabold text-stone-900 mb-2">
                Order Placed Successfully!
              </h3>
              <p className="text-sm text-stone-600 mb-6">
                Thank you, {customerName || 'Customer'}. We have received your
                order and will contact you shortly on {customerPhone || 'your phone'} to confirm delivery.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-7 py-3 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <p className="text-stone-600 font-medium mb-1">Your cart is empty</p>
              <p className="text-xs text-stone-400">
                Tap any product to select a pack size and add it to your cart.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex gap-3.5 p-3 rounded-2xl bg-[#FAFAF8] border border-stone-200/80"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-stone-900 truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-xs text-[#7AB838] font-semibold mt-0.5">
                        Pack: {item.size}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="inline-flex items-center gap-2 bg-white border border-stone-200 rounded-full px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                            aria-label="Decrease quantity"
                            className="p-1 text-stone-600 hover:text-[#1E4D2B]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-stone-900 min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                            aria-label="Increase quantity"
                            className="p-1 text-stone-600 hover:text-[#1E4D2B]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemove(item.product.id, item.size)}
                          aria-label="Remove item"
                          className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Form */}
              <form onSubmit={handlePlaceOrder} className="space-y-3.5 pt-4 border-t border-stone-200">
                <h3 className="text-sm font-bold text-stone-900">
                  Delivery Details
                </h3>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
                <textarea
                  rows="2"
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Delivery Address"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                >
                  Place Order ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
