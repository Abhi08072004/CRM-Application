import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Ticket, TrendingUp, 
  Calendar, CheckCircle, Clock, AlertCircle, Bell 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { customerApi, ticketApi, contactApi } from '../api/api';
import '../styles/Dashboard.css';

const StatCard = ({ icon: Icon, label, value, color, trend }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}>
      <Icon size={24} />
    </div>
    <div className="stat-info">
      <p className="stat-label">{label}</p>
      <h3 className="stat-value">{value}</h3>
      {trend && <span className="stat-trend">+{trend}% from last month</span>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user, isAdmin, isSales, isHR, isCustomer } = useAuth();
  const { notifications } = useNotifications();
  const [stats, setStats] = useState({
    customers: 0,
    tickets: 0,
    contacts: 0,
    activeTasks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        let customersData = [];
        let ticketsData = [];
        let contactsCount = 0;

        if (!isCustomer) {
          const custRes = await customerApi.getAll();
          customersData = custRes.data;
          
          // Fetch contacts for each customer to get total count
          for (const cust of customersData) {
            try {
              const contactsRes = await contactApi.getByCustomerId(cust.id);
              if (contactsRes.data) contactsCount += contactsRes.data.length;
            } catch (e) {
              console.warn(`Error fetching contacts for customer ${cust.id}`);
            }
          }
        }
        
        const ticketsRes = isCustomer 
          ? await ticketApi.getByCustomerId(user.id)
          : await ticketApi.getAll();
        ticketsData = ticketsRes.data;
        
        setStats({
          customers: customersData.length,
          tickets: ticketsData.length,
          contacts: contactsCount,
          activeTasks: ticketsData.filter(t => t.status === 0 || t.status === 1).length
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [isCustomer, user.id]);

  const chartData = [
    { name: 'Mon', tickets: 4, customers: 2 },
    { name: 'Tue', tickets: 3, customers: 5 },
    { name: 'Wed', tickets: 2, customers: 3 },
    { name: 'Thu', tickets: 6, customers: 4 },
    { name: 'Fri', tickets: 8, customers: 6 },
    { name: 'Sat', tickets: 5, customers: 2 },
    { name: 'Sun', tickets: 3, customers: 1 },
  ];

  const renderDashboardContent = () => {
    if (isAdmin) return <AdminDashboard stats={stats} chartData={chartData} user={user} notifications={notifications} />;
    if (isSales) return <SalesDashboard stats={stats} chartData={chartData} user={user} />;
    if (isHR) return <HRDashboard stats={stats} user={user} />;
    if (isCustomer) return <CustomerDashboard stats={stats} user={user} />;
    return null;
  };

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div className="welcome-text">
          <h2>Hello, {user?.name}!</h2>
          <p>Here's what's happening in your CRM today.</p>
        </div>
        <div className="date-display">
          <Calendar size={18} />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>
      {renderDashboardContent()}
    </div>
  );
};

const AdminDashboard = ({ stats, chartData, user, notifications }) => (
  <>
    <div className="stats-grid">
      <StatCard icon={Users} label="Total Customers" value={stats.customers} color="blue" trend="12" />
      <StatCard icon={UserPlus} label="New Contacts" value={stats.contacts} color="green" trend="8" />
      <StatCard icon={Ticket} label="Active Tickets" value={stats.tickets} color="purple" trend="5" />
      <StatCard icon={Clock} label="Pending Tasks" value={stats.activeTasks} color="orange" trend="2" />
    </div>
    <div className="charts-grid">
      <div className="chart-card">
        <h3>System Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="tickets" fill="#00384B" radius={[4, 4, 0, 0]} />
            <Bar dataKey="customers" fill="#BBD437" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="recent-activity card">
        <h3>Admin Alerts</h3>
        <div className="activity-list">
          {notifications.length === 0 ? (
            <div className="empty-activity">
              <Bell size={24} opacity={0.3} />
              <p>No recent alerts</p>
            </div>
          ) : (
            notifications.slice(0, 5).map(notif => (
              <div key={notif.id} className={`activity-item ${notif.type}`}>
                <div className={`activity-icon ${notif.type}`}>
                  {notif.type === 'success' ? <CheckCircle size={16} /> : 
                   notif.type === 'warning' ? <AlertCircle size={16} /> : 
                   <Bell size={16} />}
                </div>
                <div className="activity-info">
                  <p className="activity-title">{notif.title}</p>
                  <p className="activity-msg">{notif.message}</p>
                  <p className="activity-time">{notif.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  </>
);

const SalesDashboard = ({ stats, chartData, user }) => (
  <>
    <div className="stats-grid">
      <StatCard icon={Users} label="My Clients" value={stats.customers} color="blue" />
      <StatCard icon={Ticket} label="Active Tickets" value={stats.tickets} color="purple" />
      <StatCard icon={Clock} label="Pending Tasks" value={stats.activeTasks} color="orange" />
    </div>
    <div className="charts-grid">
      <div className="chart-card">
        <h3>Sales Pipeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="customers" stroke="#BBD437" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  </>
);

const HRDashboard = ({ stats, user }) => (
  <div className="stats-grid">
    <StatCard icon={Users} label="Total Employees" value={stats.customers || "0"} color="blue" />
    <StatCard icon={CheckCircle} label="Active Users" value={stats.contacts || "0"} color="green" />
    <StatCard icon={AlertCircle} label="Pending Tickets" value={stats.activeTasks || "0"} color="orange" />
  </div>
);

const CustomerDashboard = ({ stats, user }) => (
  <div className="stats-grid">
    <StatCard icon={Ticket} label="My Tickets" value={stats.tickets} color="purple" />
    <StatCard icon={Clock} label="Active Tasks" value={stats.activeTasks} color="green" />
  </div>
);


export default Dashboard;
