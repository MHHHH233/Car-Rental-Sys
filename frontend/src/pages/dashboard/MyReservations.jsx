/**
 * BouziCars — My Reservations Page
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, X } from 'lucide-react';
import { reservationService } from '../../services/api';
import { formatDate, formatPrice, getApiError } from '../../utils/helpers';
import { StatusBadge, EmptyState, Button, Modal } from '../../components/common';
import { staggerContainer, staggerItem } from '../../animations/variants';
import { toast } from 'react-toastify';

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchData = () => {
    reservationService.getAll().then(r => setReservations(r.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await reservationService.cancel(cancelId);
      toast.success('Reservation cancelled');
      setCancelId(null);
      fetchData();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-foreground" >My Reservations</h1>
      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}</div>
      ) : reservations.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No reservations yet" description="Browse our cars and book your first ride!" />
      ) : (
        <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-4">
          {reservations.map(r => (
            <motion.div key={r.id} variants={staggerItem} className="card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-sm font-semibold text-foreground" >Reservation #{r.id}</h3>
                    <StatusBadge status={r.orderStatus} />
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-ghost" >
                    <span>{formatDate(r.dateDebut)} → {formatDate(r.dateFin)}</span>
                    {r.ville && <span>📍 {r.ville}</span>}
                    {r.totalPrice && <span className="font-semibold text-primary-600">{formatPrice(r.totalPrice)}</span>}
                  </div>
                </div>
                {['PENDING', 'CONFIRMED'].includes(r.orderStatus) && (
                  <Button variant="danger" size="sm" onClick={() => setCancelId(r.id)}><X className="w-3 h-3" /> Cancel</Button>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Reservation">
        <p className="text-sm mb-6 text-muted" >Are you sure you want to cancel reservation #{cancelId}? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setCancelId(null)}>Keep It</Button>
          <Button variant="danger" onClick={handleCancel} loading={cancelling}>Yes, Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
