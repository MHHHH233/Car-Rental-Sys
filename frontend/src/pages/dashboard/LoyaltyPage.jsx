/**
 * BouziCars — Loyalty Points Page
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Gift, TrendingUp } from 'lucide-react';
import { loyaltyService } from '../../services/api';
import { LOYALTY_TIERS } from '../../constants';
import { formatDate } from '../../utils/helpers';
import { Skeleton } from '../../components/common';
import { scrollReveal, staggerContainer, staggerItem } from '../../animations/variants';

export default function LoyaltyPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loyaltyService.getPoints().then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const points = data?.totalPoints || 0;
  const history = data?.history || [];
  const nextTier = LOYALTY_TIERS.find(t => t.points > points) || LOYALTY_TIERS[LOYALTY_TIERS.length - 1];
  const progress = Math.min((points / nextTier.points) * 100, 100);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-foreground" >Loyalty Program</h1>
      {loading ? <Skeleton className="h-40 mb-6" /> : (
        <motion.div {...scrollReveal} className="card p-6 mb-8 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center"><Award className="w-7 h-7" /></div>
            <div>
              <p className="text-3xl font-bold">{points}</p>
              <p className="text-sm text-white/70">Total Points</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-white/70 mb-1">
              <span>{points} pts</span><span>{nextTier.points} pts — {nextTier.reward}</span>
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
      {/* Reward Tiers */}
      <h2 className="text-lg font-semibold mb-4 text-foreground" >Reward Tiers</h2>
      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {LOYALTY_TIERS.map(t => (
          <motion.div key={t.points} variants={staggerItem} className={`card p-5 text-center ${points >= t.points ? 'ring-2 ring-accent-500' : ''}`}>
            <div className="text-3xl mb-2">{t.icon}</div>
            <p className="font-bold text-lg text-foreground" >{t.points} pts</p>
            <p className="text-sm text-ghost" >{t.reward}</p>
            {points >= t.points && <span className="inline-block mt-2 text-xs font-semibold text-accent-600 bg-accent-50 px-2 py-1 rounded-full">Unlocked</span>}
          </motion.div>
        ))}
      </motion.div>
      {/* History */}
      <h2 className="text-lg font-semibold mb-4 text-foreground" >Points History</h2>
      {history.length === 0 ? (
        <p className="text-sm text-ghost" >No activity yet.</p>
      ) : (
        <div className="card divide-y" style={{ '--tw-divide-color': 'var(--border-primary)' }}>
          {history.map(h => (
            <div key={h.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-accent-500" />
                <div>
                  <p className="text-sm font-medium text-foreground" >{h.reason}</p>
                  <p className="text-xs text-ghost" >{formatDate(h.createdAt)}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-accent-600">+{h.points}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
