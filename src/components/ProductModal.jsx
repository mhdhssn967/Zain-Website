import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Check, ShoppingBag, Plus, Minus } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function ProductModal({ product, onClose }) {
  const navigate = useNavigate();
  const [isClosing, setIsClosing] = useState(false);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || '');
  const [expanded, setExpanded] = useState(false);
  const cart = useStore((s) => s.cart);
  const addToCart = useStore((s) => s.addToCart);
  const updateQty = useStore((s) => s.updateQty);

  if (!product) return null;

  const activeSize = selectedSize || product.sizes[0];
  const cartItem = cart.find(
    (item) => item.product.id === product.id && item.size === activeSize
  );
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
    }, 360);
  };

  const handleViewCart = () => {
    if (isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      navigate('/cart');
    }, 360);
  };

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
    >
      <div
        className={`${
          isClosing ? 'animate-slide-down' : 'animate-slide-up'
        } bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl grid sm:grid-cols-2 relative`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 text-stone-700 hover:bg-stone-100 flex items-center justify-center shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-square sm:aspect-auto bg-stone-100">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#7AB838]">
              {product.category}
            </span>
            <h3 className="text-2xl font-extrabold text-stone-900 mt-1 mb-1">
              {product.name}
            </h3>
            <p className="text-xl font-extrabold text-[#1E4D2B] mb-3">
              ₹{product.price ?? 100}
            </p>
            <div className="mb-5">
              <p
                className={`text-sm text-stone-600 leading-relaxed ${
                  expanded ? '' : 'line-clamp-3'
                }`}
              >
                {product.description}
              </p>
              {product.description && product.description.length > 120 && (
                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  className="mt-1 text-xs font-bold text-[#1E4D2B] hover:underline"
                >
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>

            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                Pack Size
              </p>
              <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#1E4D2B] text-white text-xs font-semibold shadow-sm">
                <Check className="w-3 h-3" />
                {activeSize}
              </span>
            </div>
          </div>

          {quantity > 0 ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3 p-1.5 rounded-full bg-[#1E4D2B]/10 border border-[#1E4D2B]/20">
                <button
                  type="button"
                  onClick={() => updateQty(product.id, activeSize, -1)}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 rounded-full bg-white text-[#1E4D2B] flex items-center justify-center shadow-sm hover:bg-stone-50 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-extrabold text-[#1E4D2B]">
                  {quantity} in cart ({activeSize})
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(product.id, activeSize, 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-10 rounded-full bg-[#1E4D2B] text-white flex items-center justify-center shadow-sm hover:bg-[#15381F] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleViewCart}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F2B705] text-[#1E4D2B] text-sm font-bold hover:brightness-95 transition-all shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                View Cart &amp; Place Order
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, activeSize)}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors shadow-md"
            >
              <ShoppingBag className="w-4 h-4 text-[#F2B705]" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
