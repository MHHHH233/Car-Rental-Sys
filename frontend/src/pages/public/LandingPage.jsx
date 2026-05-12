import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car, Shield, Clock, MapPin, Star, ArrowRight, Sparkles, Users, Award, Headphones, CheckCircle } from 'lucide-react';
import { carService } from '../../services/api';
import { formatPrice, getCarImageUrl } from '../../utils/helpers';
import CarCard from '../../components/cards/CarCard';
import { CardSkeleton } from '../../components/common';

const stats = [
  { value: '500+', label: 'Vehicles' },
  { value: '12K+', label: 'Happy Clients' },
  { value: '8', label: 'City Agencies' },
  { value: '4.9★', label: 'Rating' },
];

const features = [
  { icon: Shield, title: 'Fully Insured', desc: 'Every vehicle comes with comprehensive insurance coverage for peace of mind.' },
  { icon: Clock, title: '24/7 Support', desc: 'Round-the-clock assistance wherever you are in Morocco.' },
  { icon: MapPin, title: 'Free Delivery', desc: 'We deliver your car to any address — hotel, airport, or home.' },
  { icon: Award, title: 'Loyalty Rewards', desc: 'Earn points with every rental and unlock exclusive member benefits.' },
];

export default function LandingPage() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carService.getAll()
      .then(res => setCars((res.data.data || []).slice(0, 3)))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* ── Hero ── */}
      <section
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)' }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.04 }}>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full" style={{ background: '#2563eb', filter: 'blur(120px)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full" style={{ background: '#f97316', filter: 'blur(100px)' }} />
        </div>

        <div className="container-wide relative z-10 pt-24 pb-20">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-8"
              style={{ background: 'rgba(37,99,235,0.2)', border: '1px solid rgba(37,99,235,0.4)', color: '#93c5fd' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Morocco's Premier Car Rental
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-7xl font-black leading-[1.05] tracking-tight mb-6 text-white"
            >
              Drive the Finest.
              <br />
              <span style={{ color: '#60a5fa' }}>Live the Journey.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg font-medium leading-relaxed mb-10 max-w-xl"
              style={{ color: '#94a3b8' }}
            >
              Premium vehicles, transparent pricing, and seamless service across Morocco.
              Book in minutes, drive in style.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-4 mb-16"
            >
              <Link
                to="/cars"
                className="btn-base btn-primary px-8 py-3.5 text-sm shadow-2xl"
                style={{ boxShadow: '0 8px 32px rgba(37,99,235,0.4)' }}
              >
                Browse Fleet <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold transition-all"
                style={{ border: '1px solid rgba(255,255,255,0.2)', color: '#e2e8f0' }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
              >
                Create Account
              </Link>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-wrap gap-10"
            >
              {stats.map((s, i) => (
                <div key={i}>
                  <p className="text-3xl font-black text-white">{s.value}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider mt-0.5" style={{ color: '#64748b' }}>{s.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f1f5f9)' }} />
      </section>

      {/* ── Features strip ── */}
      <section className="py-20" style={{ background: '#ffffff' }}>
        <div className="container-wide">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 rounded-2xl group"
                style={{ border: '1px solid #e2e8f0', background: '#fafafa' }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-all group-hover:scale-110" style={{ background: '#eff6ff' }}>
                  <f.icon className="w-5 h-5" style={{ color: '#2563eb' }} />
                </div>
                <h3 className="font-bold text-base mb-2" style={{ color: '#0f172a' }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#64748b' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Cars ── */}
      <section className="py-24" style={{ background: '#f8fafc' }}>
        <div className="container-wide">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#2563eb' }}>Our Fleet</p>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: '#0f172a' }}>Featured Vehicles</h2>
              <p className="text-base font-medium mt-2" style={{ color: '#64748b' }}>
                Handpicked models maintained to the highest standards.
              </p>
            </div>
            <Link
              to="/cars"
              className="flex items-center gap-2 text-sm font-bold transition-all hover:gap-3 flex-shrink-0"
              style={{ color: '#2563eb' }}
            >
              View All Cars <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
              : cars.map(car => (
                  <motion.div
                    key={car.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    <CarCard car={car} />
                  </motion.div>
                ))
            }
          </div>
        </div>
      </section>

      {/* ── Why BouziCars ── */}
      <section className="py-24" style={{ background: '#ffffff' }}>
        <div className="container-wide">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#2563eb' }}>Why Choose Us</p>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-6" style={{ color: '#0f172a' }}>
                The BouziCars<br />Difference
              </h2>
              <p className="text-base font-medium leading-relaxed mb-10" style={{ color: '#64748b' }}>
                We don't just rent cars — we craft experiences. From the moment you book to the moment you return the keys, we're with you every step of the way.
              </p>

              <div className="space-y-5">
                {[
                  'No hidden fees — what you see is what you pay',
                  'Fleet of 500+ vehicles across all categories',
                  'Instant booking confirmation via email & SMS',
                  'Door-to-door delivery across Morocco',
                  'Loyalty program with real rewards',
                  'Verified, clean and sanitized vehicles',
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#16a34a' }} />
                    <span className="text-sm font-medium" style={{ color: '#334155' }}>{item}</span>
                  </div>
                ))}
              </div>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 mt-10 text-sm font-bold transition-all hover:gap-3"
                style={{ color: '#2563eb' }}
              >
                Learn More About Us <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative"
            >
              {/* Main image box */}
              <div className="rounded-2xl overflow-hidden shadow-2xl aspect-[4/5]" style={{ background: '#e2e8f0' }}>
                <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)' }}>
                  <Car className="w-24 h-24 mb-6" style={{ color: '#60a5fa', opacity: 0.8 }} />
                  <p className="text-xl font-black text-white text-center px-8">Premium Experience. Every Drive.</p>
                  <p className="text-sm mt-3 text-center px-8" style={{ color: '#94a3b8' }}>
                    Trusted by thousands of customers across Morocco
                  </p>
                </div>
              </div>

              {/* Floating stat badge */}
              <div
                className="absolute -bottom-6 -left-6 rounded-2xl p-6 shadow-2xl"
                style={{ background: '#2563eb', minWidth: '160px' }}
              >
                <p className="text-3xl font-black text-white">4.9★</p>
                <p className="text-xs font-bold mt-1" style={{ color: '#bfdbfe' }}>Customer Rating</p>
                <p className="text-xs mt-0.5" style={{ color: '#93c5fd' }}>Based on 2,400+ reviews</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section
        className="py-20"
        style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)' }}
      >
        <div className="container-wide text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#60a5fa' }}>Ready to Ride?</p>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-6">
              Book Your Car Today
            </h2>
            <p className="text-base font-medium mb-10 max-w-lg mx-auto" style={{ color: '#94a3b8' }}>
              Join thousands of satisfied customers and experience Morocco on your own terms.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/cars"
                className="btn-base btn-primary px-8 py-3.5 text-sm"
                style={{ boxShadow: '0 8px 32px rgba(37,99,235,0.35)' }}
              >
                Browse Fleet <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="px-8 py-3.5 rounded-xl text-sm font-semibold transition-all"
                style={{ border: '1px solid rgba(255,255,255,0.25)', color: '#e2e8f0' }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}
              >
                Sign Up Free
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
