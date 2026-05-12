/**
 * BouziCars — Car Details Page
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Users, Snowflake, Bluetooth, Shield, Gauge, ArrowLeft, CalendarDays, MapPin } from 'lucide-react';
import { carService, reservationService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, calcDays, getCarImageUrl, getApiError } from '../../utils/helpers';
import { reservationSchema } from '../../validators/schemas';
import { Button, Skeleton } from '../../components/common';
import { pageTransition } from '../../animations/variants';
import { toast } from 'react-toastify';

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [booking, setBooking] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(reservationSchema),
    defaultValues: { fullname: user?.fullname || '', email: user?.email || '', phone: user?.phone || '' },
  });

  useEffect(() => {
    carService.getById(id).then(r => setCar(r.data.data)).catch(() => navigate('/cars')).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user) {
      setValue('fullname', user.fullname || '');
      setValue('email', user.email || '');
      setValue('phone', user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (startDate) setValue('dateDebut', startDate);
    if (endDate) setValue('dateFin', endDate);
  }, [startDate, endDate]);

  const days = startDate && endDate ? calcDays(startDate, endDate) : 0;
  const pricePerDay = car ? (car.prixReduit || car.prixActuel) : 0;
  const total = days * pricePerDay;

  const onSubmit = async (data) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setBooking(true);
    try {
      const payload = {
        voitureId: car.id,
        dateDebut: data.dateDebut.toISOString(),
        dateFin: data.dateFin.toISOString(),
        ville: data.ville,
        fullname: data.fullname,
        email: data.email,
        phone: data.phone,
        specialRequests: data.specialRequests || '',
      };
      await reservationService.create(payload);
      toast.success('Reservation created successfully!');
      navigate('/dashboard/reservations');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBooking(false);
    }
  };

  if (loading) return (
    <div className="container-wide py-12">
      <Skeleton className="h-96 w-full mb-8" />
      <Skeleton className="h-8 w-64 mb-4" />
      <Skeleton className="h-4 w-48" />
    </div>
  );

  if (!car) return null;
  const features = [
    { icon: Users, label: `${car.capacite} Seats`, active: true },
    { icon: Gauge, label: car.gearbox, active: true },
    { icon: Snowflake, label: 'A/C', active: car.climatisation },
    { icon: Bluetooth, label: 'Bluetooth', active: car.bluetooth },
    { icon: Shield, label: 'Airbag', active: car.airbag },
  ];

  return (
    <motion.div {...pageTransition} className="py-8">
      <div className="container-wide">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm mb-6 transition-colors text-ghost hover:text-primary-500"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left — Car Info */}
          <div className="lg:col-span-3 space-y-6">
            <div className="card overflow-hidden">
              <img src={getCarImageUrl(car.imagePath)} alt={car.nom} className="w-full h-80 md:h-[420px] object-cover"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=500&fit=crop'; }} />
            </div>
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground" >{car.nom}</h1>
                  <p className="text-sm mt-1 text-ghost" >{car.brand} • {car.matricule}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">{formatPrice(pricePerDay)}</p>
                  {car.prixReduit && car.prixReduit < car.prixActuel && (
                    <p className="text-sm line-through text-ghost" >{formatPrice(car.prixActuel)}</p>
                  )}
                  <p className="text-xs text-ghost" >per day</p>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <h3 className="text-sm font-semibold mb-4 text-foreground" >Features & Specs</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {features.map(f => (
                  <div key={f.label} className={`bg-elevated flex items-center gap-3 p-3 rounded-xl ${f.active ? '' : 'opacity-40'}`} >
                    <f.icon className="w-5 h-5 text-primary-500" />
                    <span className="text-sm font-medium text-muted" >{f.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-ghost" >
                <Gauge className="w-4 h-4" /> {car.kilometrage?.toLocaleString()} km
              </div>
            </div>
          </div>

          {/* Right — Booking Form */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <h3 className="text-lg font-semibold mb-6 text-foreground" >Book This Car</h3>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="input-label">Pick-up</label>
                    <DatePicker selected={startDate} onChange={d => setStartDate(d)} minDate={new Date()} selectsStart startDate={startDate} endDate={endDate}
                      className="input-field w-full" placeholderText="Start date" dateFormat="dd/MM/yyyy" />
                    {errors.dateDebut && <p className="error-text">{errors.dateDebut.message}</p>}
                  </div>
                  <div>
                    <label className="input-label">Return</label>
                    <DatePicker selected={endDate} onChange={d => setEndDate(d)} minDate={startDate || new Date()} selectsEnd startDate={startDate} endDate={endDate}
                      className="input-field w-full" placeholderText="End date" dateFormat="dd/MM/yyyy" />
                    {errors.dateFin && <p className="error-text">{errors.dateFin.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="input-label">City</label>
                  <input {...register('ville')} className={`input-field ${errors.ville ? 'input-error' : ''}`} placeholder="e.g. Casablanca" />
                  {errors.ville && <p className="error-text">{errors.ville.message}</p>}
                </div>
                <div>
                  <label className="input-label">Full Name</label>
                  <input {...register('fullname')} className={`input-field ${errors.fullname ? 'input-error' : ''}`} />
                  {errors.fullname && <p className="error-text">{errors.fullname.message}</p>}
                </div>
                <div>
                  <label className="input-label">Email</label>
                  <input {...register('email')} className={`input-field ${errors.email ? 'input-error' : ''}`} />
                  {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="input-label">Phone</label>
                  <input {...register('phone')} className={`input-field ${errors.phone ? 'input-error' : ''}`} />
                  {errors.phone && <p className="error-text">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="input-label">Special Requests</label>
                  <textarea {...register('specialRequests')} className="input-field min-h-[80px]" placeholder="GPS, child seat, etc." />
                </div>
                {days > 0 && (
                  <div className="rounded-xl p-4 bg-elevated" >
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-ghost" >{formatPrice(pricePerDay)} × {days} days</span>
                      <span className="text-muted" >{formatPrice(total)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-2 border-border text-foreground" >
                      <span>Total</span>
                      <span className="text-primary-600">{formatPrice(total)}</span>
                    </div>
                  </div>
                )}
                <Button type="submit" variant="primary" className="w-full" size="lg" loading={booking} disabled={!car.disponible}>
                  {car.disponible ? 'Reserve Now' : 'Unavailable'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
