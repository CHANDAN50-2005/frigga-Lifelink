import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import api from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { fadeUpVariant } from '../utils/constants';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { refreshCounts } = useNotifications();

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      refreshCounts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      refreshCounts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
            Notifications
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Real-time updates on potential matches, claims, messages, and recoveries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading...</p>
      ) : notifications.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center text-sm">
          You&apos;re all caught up! No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
              className={`rounded-lg border p-4 transition-colors flex items-start justify-between gap-3 ${
                n.isRead
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant opacity-80'
                  : 'bg-light-primary-container/30 dark:bg-dark-primary-container/30 border-deep-indigo/40 cursor-pointer'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.isRead && <Circle className="w-2.5 h-2.5 fill-deep-indigo text-deep-indigo shrink-0" />}
                  <h3 className="font-headline text-sm font-bold">{n.title}</h3>
                </div>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {n.message}
                </p>
                <p className="text-[11px] text-light-outline dark:text-dark-outline">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              {n.link && (
                <Link
                  to={n.link}
                  className="text-xs font-semibold text-deep-indigo dark:text-dark-primary hover:underline shrink-0"
                >
                  Open
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default NotificationsPage;
