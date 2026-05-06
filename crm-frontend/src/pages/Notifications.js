import React from 'react';
import { 
  Bell, Trash2, CheckCircle, Clock, 
  AlertCircle, X, CheckSquare 
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import '../styles/Notifications.css';

const NotificationsPage = () => {
  const { notifications, clearAll, removeNotification, markAsRead } = useNotifications();

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle size={20} className="text-green" />;
      case 'warning': return <AlertCircle size={20} className="text-orange" />;
      default: return <Clock size={20} className="text-blue" />;
    }
  };

  return (
    <div className="notifications-page">
      <div className="page-header">
        <div className="header-text">
          <h2>Your Notifications</h2>
          <p>Stay updated with the latest activity in your CRM</p>
        </div>
        {notifications.length > 0 && (
          <button className="clear-all-btn" onClick={clearAll}>
            <Trash2 size={18} />
            <span>Clear All</span>
          </button>
        )}
      </div>

      <div className="notifications-container">
        {notifications.length === 0 ? (
          <div className="empty-state card">
            <Bell size={60} opacity={0.1} />
            <h3>No notifications yet</h3>
            <p>We'll notify you when something important happens.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map(notif => (
              <div key={notif.id} className={`notif-card card ${notif.read ? 'read' : 'unread'} ${notif.type}`}>
                <div className="notif-icon-wrapper">
                  {getIcon(notif.type)}
                </div>
                <div className="notif-main">
                  <div className="notif-title-row">
                    <h3>{notif.title}</h3>
                    <span className="notif-time">{notif.time}</span>
                  </div>
                  <p className="notif-message">{notif.message}</p>
                  <div className="notif-actions">
                    {!notif.read && (
                      <button className="notif-action mark-read" onClick={() => markAsRead(notif.id)}>
                        <CheckSquare size={14} />
                        <span>Mark as read</span>
                      </button>
                    )}
                    <button className="notif-action delete" onClick={() => removeNotification(notif.id)}>
                      <X size={14} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
