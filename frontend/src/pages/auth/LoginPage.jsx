import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Eye, EyeOff, Car, ArrowRight, Shield, Clock, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../validators/schemas';
import { Button } from '../../components/common';
import { pageTransition } from '../../animations/variants';
import { getApiError } from '../../utils/helpers';
import { toast } from 'react-toastify';

const perks = [
  { icon: Shield, text: 'Fully insured vehicles' },
  { icon: Clock, text: '24/7 customer support' },
  { icon: Award, text: 'Loyalty rewards program' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(loginSchema) });
  const from = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data);
      navigate(user.role === 'ADMIN' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div {...pageTransition} className="min-h-screen flex">
      {/* Left panel — brand */}
      <div
        className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)' }}
      >
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#2563eb' }}>
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">
            Bouzi<span style={{ color: '#60a5fa' }}>Cars</span>
          </span>
        </Link>

        <div>
          <h2 className="text-4xl font-black text-white leading-tight mb-6">
            Welcome back to<br />
            <span style={{ color: '#60a5fa' }}>BouziCars</span>
          </h2>
          <p className="text-base font-medium mb-10" style={{ color: '#94a3b8' }}>
            Your premium car rental experience awaits. Sign in to manage bookings, track rewards, and explore our fleet.
          </p>
          <div className="space-y-4">
            {perks.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(37,99,235,0.25)' }}>
                  <p.icon className="w-4 h-4" style={{ color: '#60a5fa' }} />
                </div>
                <span className="text-sm font-medium" style={{ color: '#cbd5e1' }}>{p.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs" style={{ color: '#475569' }}>© {new Date().getFullYear()} BouziCars. All rights reserved.</p>
      </div>

      {/* Right panel — form */}
      <div
        className="flex-1 flex items-center justify-center p-6 lg:p-12"
        style={{ background: '#f8fafc' }}
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#2563eb' }}>
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold" style={{ color: '#0f172a' }}>
              Bouzi<span style={{ color: '#2563eb' }}>Cars</span>
            </span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-black mb-1" style={{ color: '#0f172a' }}>Sign In</h1>
            <p className="text-sm font-medium" style={{ color: '#64748b' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#2563eb' }} className="font-bold hover:underline">
                Create one free
              </Link>
            </p>
          </div>

          <div
            className="rounded-2xl p-8"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="input-label">Email Address</label>
                <input
                  {...register('email')}
                  type="email"
                  className={`input-field ${errors.email ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                />
                {errors.email && <p className="error-text">{errors.email.message}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="input-label mb-0">Password</label>
                  <a href="#" className="text-xs font-semibold" style={{ color: '#2563eb' }}>Forgot password?</a>
                </div>
                <div className="relative">
                  <input
                    {...register('password')}
                    type={showPw ? 'text' : 'password'}
                    className={`input-field pr-10 ${errors.password ? 'input-error' : ''}`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: '#94a3b8' }}
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                size="lg"
                loading={loading}
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
