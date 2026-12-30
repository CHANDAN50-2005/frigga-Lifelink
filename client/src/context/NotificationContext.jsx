import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  const refreshCounts = useCallback(async () => {
    if (!user) {
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }
    try {
      const [notifRes, convRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/messages/conversations'),
      ]);
      setUnreadNotifications(notifRes.data.data.unreadCount || 0);
      const msgUnread = (convRes.data.data.conversations || []).reduce(
        (acc, c) => acc + (c.unreadCount || 0),
        0
      );
      setUnreadMessages(msgUnread);
    } catch {
      // Ignore background poll error
    }
  }, [user]);

  useEffect(() => {
    refreshCounts();
    if (!user) return;
    const id = setInterval(refreshCounts, 20000);
    return () => clearInterval(id);
  }, [user, refreshCounts]);

  return (
    <NotificationContext.Provider value={{ unreadNotifications, unreadMessages, refreshCounts }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
