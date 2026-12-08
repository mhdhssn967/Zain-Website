import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from '../lib/firebase';
import {
  User,
  Phone,
  MapPin,
  LogOut,
  Edit3,
  Check,
  ArrowLeft,
  Mail,
} from 'lucide-react';
import { useStore } from '../store/useStore';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const user = useStore((s) => s.user);
  const loginWithGoogle = useStore((s) => s.loginWithGoogle);
  const createAccount = useStore((s) => s.createAccount);
  const updateProfile = useStore((s) => s.updateProfile);
  const logout = useStore((s) => s.logout);

  // Auth mode: 'choose' | 'google-details' | 'create-account'
  const [authStep, setAuthStep] = useState('choose');
  const [googleUser, setGoogleUser] = useState({ name: '', email: '' });

  // Form fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [authError, setAuthError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
      const data = userDoc.exists() ? userDoc.data() : {};
      await loginWithGoogle({
        uid: cred.user.uid,
        name: data.name || cred.user.displayName || 'Zain Customer',
        email: cred.user.email || email,
        phone: data.phone || '',
        address: data.address || '',
      });
      if (redirect) {
        navigate(redirect);
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleGoogleStart = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setGoogleUser({
        uid: result.user.uid,
        name: result.user.displayName || 'Zain Customer',
        email: result.user.email || '',
      });
      setPhone('');
      setAddress('');
      setAuthStep('google-details');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleGoogleComplete = async (e) => {
    e.preventDefault();
    await loginWithGoogle({
      uid: googleUser.uid,
      name: googleUser.name,
      email: googleUser.email,
      phone,
      address,
    });
    if (redirect) {
      navigate(redirect);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await createAccount({
        uid: cred.user.uid,
        name,
        email,
        phone,
        address,
      });
      if (redirect) {
        navigate(redirect);
      }
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateProfile({ name, phone, address });
    setIsEditing(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  const startEditing = () => {
    setName(user.name);
    setPhone(user.phone);
    setAddress(user.address);
    setIsEditing(true);
  };

  return (
    <section className="pt-24 pb-16 sm:pt-28 sm:pb-24 min-h-[75vh] bg-[#FAFAF8]">
      <div className="max-w-xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E4D2B] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {user ? (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-stone-100">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#1E4D2B] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                  {user.name?.charAt(0)?.toUpperCase() || 'Z'}
                </div>
                <div>
                  <h1 className="text-xl font-extrabold text-stone-900">
                    {user.name}
                  </h1>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#1E4D2B]/10 text-[#1E4D2B] text-xs font-semibold mt-0.5">
                    {user.provider === 'google' ? 'Google Account' : 'Zain Account'}
                  </span>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold hover:bg-stone-200 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
              )}
            </div>

            {savedMsg && (
              <div className="mt-4 px-4 py-2.5 rounded-xl bg-[#7AB838]/15 text-[#1E4D2B] text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4" />
                Profile updated successfully!
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSaveEdit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Delivery Address
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-3 rounded-full bg-stone-100 text-stone-700 text-sm font-semibold hover:bg-stone-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-6 space-y-4">
                {user.email && (
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAFAF8]">
                    <Mail className="w-4 h-4 text-[#1E4D2B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-stone-400">Email</p>
                      <p className="text-sm font-semibold text-stone-900">{user.email}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAFAF8]">
                  <Phone className="w-4 h-4 text-[#1E4D2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-stone-400">
                      Phone Number
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {user.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAFAF8]">
                  <MapPin className="w-4 h-4 text-[#1E4D2B] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-stone-400">
                      Delivery Address
                    </p>
                    <p className="text-sm font-semibold text-stone-900">
                      {user.address}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                  <Link
                    to="/orders"
                    className="px-5 py-2.5 rounded-full bg-[#1E4D2B] text-white text-sm font-semibold hover:bg-[#15381F] transition-colors"
                  >
                    View My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-[#1E4D2B]/10 text-[#1E4D2B] flex items-center justify-center mx-auto mb-3">
                <User className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-stone-900">
                {authStep === 'google-details'
                  ? 'Complete Your Profile'
                  : authStep === 'create-account'
                  ? 'Create Your Account'
                  : 'Sign In to Order'}
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                {authStep === 'google-details'
                  ? `Signed in as ${googleUser.email}. Add your phone & delivery address.`
                  : 'Login with Google or create an account with your phone & delivery address.'}
              </p>
            </div>

            {authStep === 'choose' && (
              <div className="space-y-4">
                {authError && (
                  <p className="text-xs text-red-600 bg-red-50 rounded-xl p-2.5">
                    {authError}
                  </p>
                )}

                <form onSubmit={handleEmailLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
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
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-3 bg-white text-stone-400 font-semibold">
                      OR
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleStart}
                  className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-white border border-stone-300 text-stone-800 text-sm font-bold hover:bg-stone-50 transition-colors shadow-sm"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-stone-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-3 bg-white text-stone-400 font-semibold">
                      OR
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setPhone('');
                    setAddress('');
                    setAuthStep('create-account');
                  }}
                  className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                >
                  Create Account
                </button>
              </div>
            )}

            {authStep === 'google-details' && (
              <form onSubmit={handleGoogleComplete} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Delivery Address
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat, Street, City, PIN"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                >
                  Save Profile &amp; Continue
                </button>
                <button
                  type="button"
                  onClick={() => setAuthStep('choose')}
                  className="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Back
                </button>
              </form>
            )}

            {authStep === 'create-account' && (
              <form onSubmit={handleCreateAccount} className="space-y-4">
                {authError && (
                  <p className="text-xs text-red-600 bg-red-50 rounded-xl p-2.5">
                    {authError}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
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
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Delivery Address
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat, Street, City, PIN"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E4D2B]/20 focus:border-[#1E4D2B]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1E4D2B] text-white text-sm font-bold hover:bg-[#15381F] transition-colors shadow-md"
                >
                  Create Account &amp; Save
                </button>
                <button
                  type="button"
                  onClick={() => setAuthStep('choose')}
                  className="w-full py-2 text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Back
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
