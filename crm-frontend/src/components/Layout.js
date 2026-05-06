import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  Users, UserPlus, LayoutDashboard, Ticket, 
  Settings, LogOut, Menu, X, Mail, FileText, 
  BarChart3, UserCircle, ClipboardList, Bell, Search 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import '../styles/Layout.css';

const SidebarItem = ({ icon: Icon, label, path, active, onClick }) => (
  <div 
    className={`sidebar-item ${active ? 'active' : ''}`} 
    onClick={() => onClick(path)}
  >
    <Icon size={20} />
    <span>{label}</span>
  </div>
);

const Layout = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isNotificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchTerm] = useState('');
  const { user, logout, isAdmin, isSales, isHR, isCustomer } = useAuth();
  const { notifications, unreadCount, markAsRead, clearAll } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (path) => {
    navigate(path);
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const currentPath = location.pathname;
      if (currentPath.includes('contacts')) {
        navigate(`/contacts?search=${encodeURIComponent(searchQuery)}`);
      } else if (currentPath.includes('tickets')) {
        navigate(`/tickets?search=${encodeURIComponent(searchQuery)}`);
      } else {
        navigate(`/customers?search=${encodeURIComponent(searchQuery)}`);
      }
      setSearchTerm('');
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['Admin', 'Sales', 'HR', 'Customer'] },
    { label: 'Customers', icon: Users, path: '/customers', roles: ['Admin', 'Sales', 'HR'] },
    { label: 'Contacts', icon: UserPlus, path: '/contacts', roles: ['Admin', 'Sales'] },
    { label: 'Tickets', icon: Ticket, path: '/tickets', roles: ['Admin', 'Sales', 'Support', 'Customer'] },
    { label: 'Tasks/Notes', icon: ClipboardList, path: '/notes', roles: ['Admin', 'Sales'] },
    { label: 'Stats', icon: BarChart3, path: '/stats', roles: ['Admin', 'HR'] },
    { label: 'Profile', icon: UserCircle, path: '/profile', roles: ['Admin', 'Sales', 'HR', 'Customer'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="layout">
      <div 
        className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} 
        onClick={() => setSidebarOpen(false)}
      ></div>
      
      <div className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <Link to="/" className="logo-link">
            {isSidebarOpen && <h2 className="logo">CRM</h2>}
          </Link>
          <button className="toggle-btn" onClick={() => setSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X size="20" /> : <Menu size="20" />}
          </button>
        </div>
        
        <div className="sidebar-content">
          <div className="user-profile">
            <div className="avatar">{user?.name?.charAt(0)}</div>
            {isSidebarOpen && (
              <div className="user-info">
                <p className="name">{user?.name}</p>
                <p className="role">{user?.role}</p>
              </div>
            )}
          </div>

          <nav className="nav-menu">
            {filteredNavItems.map(item => (
              <SidebarItem 
                key={item.path}
                icon={item.icon}
                label={item.label}
                path={item.path}
                active={location.pathname === item.path}
                onClick={handleNavClick}
              />
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <SidebarItem 
            icon={LogOut} 
            label="Logout" 
            path="/logout" 
            onClick={() => {
              handleLogout();
              if (window.innerWidth <= 768) setSidebarOpen(false);
            }} 
          />
        </div>
      </div>

      <main className="main-content">
        <header className="top-nav">
          <div className="mobile-header-left">
            {!isSidebarOpen && (
              <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
                <Menu size={24} />
              </button>
            )}
            <Link to="/" className="logo-link mobile-logo">
              <h2 className="logo">CRM</h2>
            </Link>
          </div>

          <form className="global-search-form" onSubmit={handleSearch}>
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search customers, contacts, tickets..." 
              value={searchQuery}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>

          <div className="top-nav-right">
            <div className="notifications-wrapper">
              <button 
                className={`notif-btn ${isNotificationsOpen ? 'active' : ''}`}
                onClick={() => setNotificationsOpen(!isNotificationsOpen)}
              >
                <Bell size={22} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>

              {isNotificationsOpen && (
                <div className="notifications-dropdown card">
                  <div className="notif-header">
                    <h3>Notifications</h3>
                    <div className="notif-header-actions">
                      {notifications.length > 0 && (
                        <button className="clear-btn" onClick={clearAll}>Clear All</button>
                      )}
                      <button className="close-btn" onClick={() => setNotificationsOpen(false)}>
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <div className="notif-empty">No new notifications</div>
                    ) : (
                      notifications.slice(0, 5).map(notif => (
                        <div key={notif.id} className={`notif-item ${notif.type} ${notif.read ? 'read' : 'unread'}`} onClick={() => markAsRead(notif.id)}>
                          <div className="notif-content">
                            <p className="notif-title">{notif.title}</p>
                            <p className="notif-msg">{notif.message}</p>
                            <p className="notif-time">{notif.time}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="notif-footer">
                    <button onClick={() => {
                      navigate('/notifications');
                      setNotificationsOpen(false);
                    }}>
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
