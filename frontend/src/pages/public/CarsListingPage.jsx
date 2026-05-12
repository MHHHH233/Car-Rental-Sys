import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, Car, SlidersHorizontal } from 'lucide-react';
import { carService } from '../../services/api';
import { useDebounce } from '../../hooks';
import { GEARBOX_OPTIONS } from '../../constants';
import { staggerContainer, staggerItem, pageTransition } from '../../animations/variants';
import CarCard from '../../components/cards/CarCard';
import { CardSkeleton, EmptyState, Button } from '../../components/common';

const PER_PAGE = 9;

export default function CarsListingPage() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [gearbox, setGearbox] = useState('');
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState('name');
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 300);

  useEffect(() => {
    carService.getAll()
      .then(r => setCars(r.data.data || []))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, []);

  const brands = useMemo(() => [...new Set(cars.map(c => c.brand))].sort(), [cars]);

  const filtered = useMemo(() => {
    let r = [...cars];
    if (q) { const s = q.toLowerCase(); r = r.filter(c => c.nom.toLowerCase().includes(s) || c.brand.toLowerCase().includes(s)); }
    if (brand)   r = r.filter(c => c.brand === brand);
    if (gearbox) r = r.filter(c => c.gearbox === gearbox);
    r = r.filter(c => (c.prixReduit || c.prixActuel) <= maxPrice);
    if (sortBy === 'price-asc')  r.sort((a, b) => (a.prixReduit || a.prixActuel) - (b.prixReduit || b.prixActuel));
    else if (sortBy === 'price-desc') r.sort((a, b) => (b.prixReduit || b.prixActuel) - (a.prixReduit || a.prixActuel));
    else r.sort((a, b) => a.nom.localeCompare(b.nom));
    return r;
  }, [cars, q, brand, gearbox, maxPrice, sortBy]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  useEffect(() => setPage(1), [q, brand, gearbox, maxPrice, sortBy]);

  const hasActiveFilters = brand || gearbox || maxPrice < 3000;

  const clearFilters = () => {
    setBrand('');
    setGearbox('');
    setMaxPrice(3000);
    setSortBy('name');
  };

  return (
    <motion.div {...pageTransition} className="min-h-screen" style={{ background: '#f1f5f9' }}>
      {/* Page header */}
      <div style={{ background: '#0f172a', paddingTop: '68px' }}>
        <div className="container-wide py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#60a5fa' }}>Our Fleet</p>
            <h1 className="text-4xl font-black text-white tracking-tight mb-2">Browse All Cars</h1>
            <p className="text-base font-medium" style={{ color: '#94a3b8' }}>
              {loading ? 'Loading...' : `${filtered.length} vehicle${filtered.length !== 1 ? 's' : ''} available`}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-wide py-8">
        {/* Search + filter toolbar */}
        <div
          className="rounded-2xl p-4 mb-6 flex flex-wrap items-center gap-3"
          style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
        >
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search by name or brand…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10 pr-4 py-2.5 w-full text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: '#94a3b8' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="input-field py-2.5 text-sm pr-8"
            style={{ minWidth: '160px' }}
          >
            <option value="name">Sort: A–Z</option>
            <option value="price-asc">Sort: Lowest Price</option>
            <option value="price-desc">Sort: Highest Price</option>
          </select>

          {/* Filters toggle */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex-shrink-0"
            style={{
              background: filtersOpen ? '#2563eb' : '#f8fafc',
              color: filtersOpen ? '#ffffff' : '#475569',
              border: filtersOpen ? 'none' : '1px solid #e2e8f0',
            }}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {hasActiveFilters && (
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black"
                style={{ background: filtersOpen ? 'rgba(255,255,255,0.3)' : '#2563eb', color: '#ffffff' }}
              >
                !
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs font-semibold transition-all"
              style={{ color: '#ef4444' }}
            >
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        {/* Expandable filters */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-6"
            >
              <div
                className="rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6"
                style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}
              >
                <div>
                  <label className="input-label">Brand</label>
                  <select
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">All Brands</option>
                    {brands.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="input-label">Transmission</label>
                  <select
                    value={gearbox}
                    onChange={e => setGearbox(e.target.value)}
                    className="input-field text-sm"
                  >
                    <option value="">All Types</option>
                    {GEARBOX_OPTIONS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="input-label mb-0">Max Price / Day</label>
                    <span className="text-sm font-bold" style={{ color: '#2563eb' }}>{maxPrice} DH</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3000}
                    step={100}
                    value={maxPrice}
                    onChange={e => setMaxPrice(+e.target.value)}
                    className="w-full cursor-pointer"
                    style={{ accentColor: '#2563eb' }}
                  />
                  <div className="flex justify-between text-xs mt-1" style={{ color: '#94a3b8' }}>
                    <span>0 DH</span>
                    <span>3,000 DH</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No vehicles found"
            description="Try adjusting your search or filters to find available cars."
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {shown.map(car => (
              <motion.div key={car.id} variants={staggerItem}>
                <CarCard car={car} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className="w-10 h-10 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: page === i + 1 ? '#2563eb' : '#ffffff',
                  color: page === i + 1 ? '#ffffff' : '#475569',
                  border: page === i + 1 ? 'none' : '1px solid #e2e8f0',
                  transform: page === i + 1 ? 'scale(1.1)' : 'none',
                  boxShadow: page === i + 1 ? '0 4px 16px rgba(37,99,235,0.3)' : 'none',
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
