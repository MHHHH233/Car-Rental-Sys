import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Cog, Snowflake, Bluetooth, Shield, ArrowRight } from 'lucide-react';
import { formatPrice, getCarImageUrl } from '../../utils/helpers';

export default function CarCard({ car }) {
  const price = car.prixReduit || car.prixActuel;
  const hasDiscount = car.prixReduit && car.prixReduit < car.prixActuel;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="card overflow-hidden flex flex-col group"
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden" style={{ background: '#f1f5f9' }}>
        <img
          src={getCarImageUrl(car.imagePath)}
          alt={car.nom}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
          onError={e => { e.target.src = '/placeholder-car.svg'; }}
        />

        {/* Tags */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide shadow-md">
              Deal
            </span>
          )}
          {!car.disponible && (
            <span className="text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide shadow-md" style={{ background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(8px)' }}>
              Reserved
            </span>
          )}
        </div>

        {/* Gearbox pill */}
        <div className="absolute bottom-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wide" style={{ background: 'rgba(255,255,255,0.92)', color: '#0f172a' }}>
          {car.gearbox}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-4">
        {/* Title + Price */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-base leading-tight mb-0.5 group-hover:text-primary-600 transition-colors" style={{ color: 'var(--text-main)' }}>
              {car.nom}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-ghost)' }}>{car.brand}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-lg font-bold leading-none" style={{ color: '#2563eb' }}>{formatPrice(price)}</p>
            {hasDiscount && (
              <p className="text-xs line-through mt-0.5" style={{ color: 'var(--text-ghost)' }}>{formatPrice(car.prixActuel)}</p>
            )}
            <p className="text-[10px] font-semibold mt-0.5" style={{ color: 'var(--text-ghost)' }}>/ day</p>
          </div>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Users,    label: `${car.capacite} seats` },
            { icon: Cog,      label: car.gearbox === 'AUTOMATIC' ? 'Automatic' : 'Manual' },
            ...(car.climatisation ? [{ icon: Snowflake, label: 'A/C' }] : []),
            ...(car.bluetooth    ? [{ icon: Bluetooth,  label: 'Bluetooth' }] : []),
            ...(car.airbag       ? [{ icon: Shield,     label: 'Airbag' }] : []),
          ].slice(0, 4).map((spec, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: '#f8fafc' }}>
              <spec.icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#64748b' }} />
              <span className="text-xs font-medium" style={{ color: '#475569' }}>{spec.label}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          to={`/cars/${car.id}`}
          className="mt-auto flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all border group/btn"
          style={{ color: '#2563eb', borderColor: '#bfdbfe', background: '#eff6ff' }}
          onMouseOver={e => {
            e.currentTarget.style.background = '#2563eb';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.borderColor = '#2563eb';
          }}
          onMouseOut={e => {
            e.currentTarget.style.background = '#eff6ff';
            e.currentTarget.style.color = '#2563eb';
            e.currentTarget.style.borderColor = '#bfdbfe';
          }}
        >
          View Details <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}
