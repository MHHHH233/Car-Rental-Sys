import { Link } from 'react-router-dom';
import { Car, Mail, Phone, MapPin, Heart, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ background: '#0f172a', color: '#94a3b8' }}>
      <div className="container-wide py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#2563eb' }}>
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Bouzi<span style={{ color: '#60a5fa' }}>Cars</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6" style={{ color: '#64748b' }}>
              Premium car rental experiences across Morocco. Drive luxury, live the adventure.
            </p>
            <div className="flex gap-2.5">
              {['Facebook', 'Instagram', 'TikTok'].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all hover:scale-105"
                  style={{ background: '#1e293b', color: '#94a3b8' }}
                  title={s}
                >
                  {s.charAt(0)}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-3">
              {[
                { label: 'Browse Cars', path: '/cars' },
                { label: 'Our Agencies', path: '/agencies' },
                { label: 'About Us', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm flex items-center gap-1.5 transition-all hover:text-white group"
                    style={{ color: '#64748b' }}
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">Support</h4>
            <ul className="space-y-3">
              {['FAQ', 'Terms of Service', 'Privacy Policy', 'Cancellation Policy'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-sm transition-all hover:text-white" style={{ color: '#64748b' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-5 uppercase tracking-wider">Contact</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: 'rgba(37,99,235,0.15)' }}>
                  <MapPin className="w-3.5 h-3.5" style={{ color: '#60a5fa' }} />
                </div>
                <span className="text-sm leading-relaxed" style={{ color: '#64748b' }}>123 Boulevard Mohamed V, Casablanca, Morocco</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(37,99,235,0.15)' }}>
                  <Phone className="w-3.5 h-3.5" style={{ color: '#60a5fa' }} />
                </div>
                <span className="text-sm" style={{ color: '#64748b' }}>+212 522 123 456</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(37,99,235,0.15)' }}>
                  <Mail className="w-3.5 h-3.5" style={{ color: '#60a5fa' }} />
                </div>
                <span className="text-sm" style={{ color: '#64748b' }}>contact@bouzicars.ma</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-14 pt-6" style={{ borderTop: '1px solid #1e293b' }}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm" style={{ color: '#475569' }}>
              © {new Date().getFullYear()} BouziCars. All rights reserved.
            </p>
            <p className="text-sm flex items-center gap-1.5" style={{ color: '#475569' }}>
              Built with <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" /> in Morocco
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
