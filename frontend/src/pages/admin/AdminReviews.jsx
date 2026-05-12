/**
 * BouziCars — Admin Reviews Moderation
 */
import { useState, useEffect } from 'react';
import { Star, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { reviewService, adminReviewService } from '../../services/api';
import { formatDate, getApiError } from '../../utils/helpers';
import { Button, EmptyState } from '../../components/common';
import { toast } from 'react-toastify';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    reviewService.getAll().then(r => setReviews(r.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(fetchData, []);

  const toggleShow = async (id, current) => {
    try { await adminReviewService.toggleShow(id, !current); toast.success('Updated'); fetchData(); } catch (err) { toast.error(getApiError(err)); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground" >Reviews Moderation</h1>
        <Button variant="secondary" size="sm" onClick={fetchData}><RefreshCw className="w-4 h-4" /></Button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-32 rounded-xl" />)}</div>
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-sm text-foreground" >{r.customerName}</p>
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}`} />
                    ))}
                  </div>
                </div>
                <button onClick={() => toggleShow(r.id, true)} className="p-2 rounded-lg hover:bg-primary-50 text-primary-600" title="Toggle visibility">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-muted" >"{r.comment}"</p>
              <p className="text-xs mt-2 text-ghost" >{formatDate(r.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
