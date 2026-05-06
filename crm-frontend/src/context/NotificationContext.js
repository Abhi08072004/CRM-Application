import React, { createContext, useContext, useState, useEffect } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('crm_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('crm_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const clearAll = () => setNotifications([]);
  
  const addNotification = (notif) => {
    const id = Date.now();
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    setNotifications(prev => [
      { 
        id, 
        title: notif.title, 
        message: notif.message, 
        time: timeString, 
        type: notif.type || 'info', 
        read: false 
      }, 
      ...prev
    ]);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, clearAll, addNotification, removeNotification, markAsRead, unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
};
