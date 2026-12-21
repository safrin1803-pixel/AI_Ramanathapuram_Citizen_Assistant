import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  Landmark,
  ArrowRight
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { t, isTamil } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(isTamil ? 'மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.' : 'Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(
        err.message ||
          (isTamil
            ? 'உள்நுழைவு தோல்வியடைந்தது. உங்கள் மின்னஞ்சல் மற்றும் கடவுச்சொல்லை சரிபார்க்கவும்.'
            : 'Login failed. Please verify your email and password.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setError(null);
    setEmail('citizen@ramanathapuram.gov.in');
    setPassword('Citizen@Rmd2026');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* District Emblem Badge */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-900 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-md">
            <Landmark className="w-8 h-8" />
          </div>
        </div>

        <h2 className="mt-4 text-center text-2xl sm:text-3xl font-extrabold text-slate-900 font-tamil">
          {isTamil ? 'குடிமக்கள் உள்நுழைவு' : 'Citizen Sign In'}
        </h2>
        <p className="mt-1 text-center text-sm text-slate-600 font-tamil">
          {isTamil ? 'முகவை 360 — ராமநாதபுரம் குடிமக்கள் சேவை' : 'Mugavai 360 — Citizen Assistant Portal'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-slate-200 sm:px-10 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-300 text-red-800 p-3.5 rounded-xl text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTamil ? 'மின்னஞ்சல் முகவரி' : 'Email Address'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isTamil ? 'கடவுச்சொல்' : 'Password'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition disabled:opacity-50 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {loading
                  ? (isTamil ? 'உள்நுழைகிறது...' : 'Signing in...')
                  : (isTamil ? 'உள்நுழைக' : 'Sign In')}
              </span>
            </button>
          </form>

          {/* Quick Demo Fill (Subtle single button without personas) */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs text-slate-500 hover:text-blue-700 transition underline cursor-pointer"
            >
              {isTamil ? 'சோதனை கணக்கு விவரங்களை நிரப்புக' : 'Fill demo credentials'}
            </button>
          </div>

          {/* Register Link */}
          <div className="pt-2 border-t border-slate-100 text-center text-xs text-slate-600">
            {isTamil ? 'புதிய பயனரா?' : "Don't have an account?"}{' '}
            <Link to="/register" className="font-semibold text-blue-700 hover:text-blue-800 underline">
              {isTamil ? 'இங்கே பதிவு செய்யவும்' : 'Register here'}
            </Link>
          </div>
        </div>

        {/* Security / Aadhaar disclaimer */}
        <div className="mt-6 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>{isTamil ? 'பாதுகாப்பான 256-பிட் குறியாக்க இணைப்பு' : 'Encrypted official citizen portal session'}</span>
        </div>
      </div>
    </div>
  );
};
