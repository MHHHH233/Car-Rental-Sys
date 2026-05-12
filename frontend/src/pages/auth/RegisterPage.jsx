import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Eye, EyeOff, Car, ArrowRight, Users, Star, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { registerSchema } from '../../validators/schemas';
import { Button } from '../../components/common';
import { pageTransition } from '../../animations/variants';
import { getApiError } from '../../utils/helpers';
import { toast } from 'react-toastify';

const highlights = [
  { icon: Users, text: '12,000+ satisfied members' },
  { icon: Star, text: 'Earn points on every rental' },
  { icon: MapPin, text: 'Access 8 agencies nationwide' },
];

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(registerSchema) });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authRegister({ fullname: data.fullname, email: data.email, password: data.password, phone: data.phone });
      toast.success('Account created! Please sign in.');
      navigate('/login');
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
            Join<br />
            <span style={{ color: '#60a5fa' }}>BouziCars</span><br />
            Today
          </h2>
          <p className="text-base font-medium mb-10" style={{ color: '#94a3b8' }}>
            Create a free account and unlock access to Morocco's finest car rental fleet, exclusive deals, and a rewarding loyalty program.
          </p>
          <div className="space-y-4">
            {highlights.map((h, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(37,99,235,0.25)' }}>
                  <h.icon className="w-4 h-4" style={{ color: '#60a5fa' }} />
                </div>
                <span className="text-sm font-medium" style={{ color: '#cbd5e1' }}>{h.text}</span>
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
            <h1 className="text-2xl font-black mb-1" style={{ color: '#0f172a' }}>Create Account</h1>
            <p className="text-sm font-medium" style={{ color: '#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#2563eb' }} className="font-bold hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <div
            className="rounded-2xl p-8"
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="input-label">Full Name</label>
                  <input
                    {...register('fullname')}
                    className={`input-field ${errors.fullname ? 'input-error' : ''}`}
                    placeholder="Ahmed Bouzi"
                  />
                  {errors.fullname && <p className="error-text">{errors.fullname.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="input-label">Email Address</label>
                  <input
                    {...register('email')}
                    type="email"
                    className={`input-field ${errors.email ? 'input-error' : ''}`}
                    placeholder="you@example.com"
                  />
                  {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="input-label">Phone Number</label>
                  <input
                    {...register('phone')}
                    className={`input-field ${errors.phone ? 'input-error' : ''}`}
                    placeholder="+212 612 345 678"
                  />
                  {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="input-label">Password</label>
                  <div className="relative">
                    <input
                      {...register('password')}
                      type={showPw ? 'text' : 'password'}
                      className={`input-field pr-10 ${errors.password ? 'input-error' : ''}`}
                      placeholder="Min. 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: '#94a3b8' }}
                      tabIndex={-1}
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="error-text">{errors.password.message}</p>}
                </div>

                <div>
                  <label className="input-label">Confirm Password</label>
                  <input
                    {...register('confirmPassword')}
                    type="password"
                    className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                    placeholder="Repeat password"
                  />
                  {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                size="lg"
                loading={loading}
              >
                Create Account <ArrowRight className="w-4 h-4" />
              </Button>

              <p className="text-center text-xs" style={{ color: '#94a3b8' }}>
                By signing up you agree to our{' '}
                <a href="#" style={{ color: '#2563eb' }} className="hover:underline">Terms of Service</a>
                {' '}and{' '}
                <a href="#" style={{ color: '#2563eb' }} className="hover:underline">Privacy Policy</a>
              </p>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
