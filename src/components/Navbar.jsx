import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, Package, User, Home, Download } from 'lucide-react';
import logo from '../assets/logo.webp';
import { useStore } from '../store/useStore';
import { usePWAInstall } from '../hooks/usePWAInstall';

const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'About', href: '/#about' },
  { label: 'Products', href: '/#products' },
  { label: 'Quality', href: '/#quality' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useStore((s) => s.user);
  const cart = useStore((s) => s.cart);
  const allOrders = useStore((s) => s.orders);
  const orders = user?.id ? allOrders.filter((o) => o.userId === user.id) : [];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const { canInstall, installApp } = usePWAInstall();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-stone-200/70'
          : 'bg-white/80 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logo}
              alt="Zain Logo"
              className="h-10 sm:h-12 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </Link>

          {/* Desktop Navigation */}
          {!isAdmin && (
            <nav className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-stone-700 hover:text-[#1E4D2B] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#F2B705] after:transition-all hover:after:w-full"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          {/* Desktop CTA */}
          {!isAdmin && (
            <div className="hidden md:flex items-center gap-2.5">
            {canInstall && (
              <button
                type="button"
                onClick={installApp}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F2B705] text-[#1E4D2B] text-sm font-bold hover:brightness-95 transition-all shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Install App</span>
              </button>
            )}
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-stone-200 text-stone-700 text-sm font-semibold hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B] transition-all"
            >
              <User className="w-4 h-4 text-[#1E4D2B]" />
              <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-stone-200 text-stone-700 text-sm font-semibold hover:border-[#1E4D2B]/40 hover:text-[#1E4D2B] transition-all"
            >
              <Package className="w-4 h-4 text-[#1E4D2B]" />
              <span>Orders</span>
              {orders.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#1E4D2B]/10 text-[#1E4D2B] text-xs font-bold">
                  {orders.length}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-all shadow-sm hover:shadow-md"
            >
              <ShoppingBag className="w-4 h-4 text-[#F2B705]" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-2 py-0.5 rounded-full bg-[#F2B705] text-[#1E4D2B] text-xs font-extrabold">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
          )}

          {/* Mobile Cart & Menu Buttons */}
          {!isAdmin && (
          <div className="md:hidden flex items-center gap-1">
            <Link
              to="/"
              aria-label="Home"
              className={`relative p-2 rounded-xl transition-colors ${
                pathname === '/'
                  ? 'bg-[#1E4D2B] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Home className="w-5 h-5" />
            </Link>
            <Link
              to="/profile"
              aria-label="Profile"
              className={`relative p-2 rounded-xl transition-colors ${
                pathname === '/profile'
                  ? 'bg-[#1E4D2B] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <User className="w-5 h-5" />
            </Link>
            <Link
              to="/orders"
              aria-label="Orders"
              className={`relative p-2 rounded-xl transition-colors ${
                pathname === '/orders'
                  ? 'bg-[#1E4D2B] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <Package className="w-5 h-5" />
            </Link>
            <Link
              to="/cart"
              aria-label="Open cart"
              className={`relative p-2 rounded-xl transition-colors ${
                pathname === '/cart'
                  ? 'bg-[#1E4D2B] text-white'
                  : 'text-[#1E4D2B] hover:bg-stone-100'
              }`}
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F2B705] text-[#1E4D2B] text-[10px] font-extrabold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-xl text-stone-700 hover:bg-stone-100 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-stone-200 shadow-lg">
          <div className="px-4 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-3 rounded-xl text-base font-medium text-stone-700 hover:bg-[#1E4D2B]/5 hover:text-[#1E4D2B] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 flex gap-2">
              <Link
                to="/orders"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl bg-stone-100 text-stone-800 font-semibold hover:bg-stone-200 transition-colors"
              >
                <Package className="w-4 h-4 text-[#1E4D2B]" />
                Orders ({orders.length})
              </Link>
              <Link
                to="/cart"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 flex-1 px-4 py-3 rounded-xl bg-[#1E4D2B] text-white font-semibold hover:bg-[#15381F] transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#F2B705]" />
                Cart ({cartCount})
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
