import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend 
} from 'recharts';
import { 
  TrendingUp, Users, Ticket, CheckCircle, 
  Clock, AlertCircle, FileText, Download 
} from 'lucide-react';
import { customerApi, ticketApi } from '../api/api';
import '../styles/Stats.css';

const Stats = () => {
  const [data, setData] = useState({
    customers: [],
    tickets: [],
    loading: true
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, ticketRes] = await Promise.all([
          customerApi.getAll(),
          ticketApi.getAll()
        ]);
        setData({
          customers: custRes.data,
          tickets: ticketRes.data,
          loading: false
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        setData(prev => ({ ...prev, loading: false }));
      }
    };
    fetchData();
  }, []);

  // Process data for charts
  const ticketStatusData = [
    { name: 'Open', value: data.tickets.filter(t => t.status === 0).length },
    { name: 'In Progress', value: data.tickets.filter(t => t.status === 1).length },
    { name: 'Closed', value: data.tickets.filter(t => t.status === 2).length },
  ].filter(d => d.value > 0);

  const COLORS = ['#00384B', '#BBD437', '#10b981', '#f59e0b'];

  const growthData = [
    { month: 'Jan', sales: 400, customers: 240 },
    { month: 'Feb', sales: 300, customers: 139 },
    { month: 'Mar', sales: 200, customers: 980 },
    { month: 'Apr', sales: 278, customers: 390 },
    { month: 'May', sales: 189, customers: 480 },
    { month: 'Jun', sales: 239, customers: 380 },
  ];

  return (
    <div className="stats-page">
      <div className="stats-header">
        <div className="header-text">
          <h2>Analytics & Reports</h2>
          <p>Real-time insights into your CRM performance</p>
        </div>
        <button className="export-btn">
          <Download size={18} />
          <span>Export PDF</span>
        </button>
      </div>

      <div className="stats-grid-top">
        <div className="stat-summary-card card">
          <div className="chart-info">
            <h3>Ticket Distribution</h3>
            <p>Breakdown by current status</p>
          </div>
          <div className="chart-wrapper pie">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={ticketStatusData.length > 0 ? ticketStatusData : [{name: 'Empty', value: 1}]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {ticketStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="stat-summary-card card">
          <div className="chart-info">
            <h3>Growth Analysis</h3>
            <p>Monthly sales and customer acquisition</p>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="customers" stroke="#00384B" strokeWidth={3} dot={{ r: 6 }} />
                <Line type="monotone" dataKey="sales" stroke="#BBD437" strokeWidth={3} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="performance-table card">
        <h3>Top Performing Sectors</h3>
        <div className="table-responsive">
          <table className="stats-table">
            <thead>
              <tr>
                <th>Industry</th>
                <th>Customers</th>
                <th>Active Tickets</th>
                <th>Efficiency</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Technology</td>
                <td>124</td>
                <td>12</td>
                <td>94%</td>
                <td><TrendingUp size={16} className="text-green" /></td>
              </tr>
              <tr>
                <td>Healthcare</td>
                <td>85</td>
                <td>8</td>
                <td>88%</td>
                <td><TrendingUp size={16} className="text-green" /></td>
              </tr>
              <tr>
                <td>Finance</td>
                <td>62</td>
                <td>15</td>
                <td>72%</td>
                <td><AlertCircle size={16} className="text-orange" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Stats;
