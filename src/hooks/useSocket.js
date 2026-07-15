import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { addNotification, setUnreadCount } from '../store/authSlice';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const qc = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('notification', (notification) => {
      dispatch(addNotification(notification));
      qc.invalidateQueries({ queryKey: ['notifications'] });
      if (typeof notification?.unread === 'number') {
        dispatch(setUnreadCount(notification.unread));
      }
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(notification.title, { body: notification.message });
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [dispatch, qc]);

  return socketRef;
}

export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}
