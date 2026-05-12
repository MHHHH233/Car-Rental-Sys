/**
 * BouziCars — Notifications Page
 */
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Check } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../utils/helpers';
import { EmptyState, Button } from '../../components/common';
import { staggerContainer, staggerItem } from '../../animations/variants';

export default function NotificationsPage() {
  const { notifications, unreadCount, loading, fetchNotifications, markAllRead, markRead } = useNotifications();

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground" >Notifications</h1>
          {unreadCount > 0 && <p className="text-sm mt-1 text-ghost" >{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && <Button variant="secondary" size="sm" onClick={markAllRead}><Check className="w-3 h-3" /> Mark all read</Button>}
      </div>
      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      ) : (
        <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-2">
          {notifications.map(n => (
            <motion.div key={n.id} variants={staggerItem}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`card p-4 flex items-start gap-3 cursor-pointer transition-all ${!n.isRead ? 'border-l-4 border-l-primary-500' : ''}`}>
              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${n.isRead ? 'bg-transparent' : 'bg-primary-500'}`} />
              <div className="flex-1">
                <p className={`text-foreground text-sm ${n.isRead ? '' : 'font-semibold'}`} >{n.message}</p>
                <p className="text-xs mt-1 text-ghost" >{formatDateTime(n.createdAt)}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
