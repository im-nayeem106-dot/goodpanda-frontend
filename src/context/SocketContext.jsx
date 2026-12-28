import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { notificationApi } from '../api/index.js';
import { mockBus } from '../api/mockBus.js';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!token || !user) {
      setNotifications([]);
      setUnread(0);
      return undefined;
    }
    notificationApi
      .list()
      .then((r) => {
        setNotifications(r.items);
        setUnread(r.unread);
      })
      .catch(() => {});

    const onNotif = (n) => {
      setNotifications((list) => [n, ...list].slice(0, 50));
      setUnread((u) => u + 1);
    };
    mockBus.on('notification', onNotif);
    return () => {
      mockBus.off('notification', onNotif);
    };
  }, [token, user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = useCallback(async (n) => {
    if (n.read) return;
    await notificationApi.markRead(n._id);
    setNotifications((list) => list.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await notificationApi.markAllRead();
    setNotifications((list) => list.map((x) => ({ ...x, read: true })));
    setUnread(0);
  }, []);

  return (
    <SocketContext.Provider value={{ socket: mockBus, notifications, unread, markRead, markAllRead }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

/** Subscribes to an in-browser event for the component's lifetime. */
export function useSocketEvent(event, handler) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = (payload) => ref.current(payload);
    mockBus.on(event, fn);
    return () => mockBus.off(event, fn);
  }, [event]);
}
