import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Ticket, Plus, Search, Filter, 
  Clock, CheckCircle, AlertCircle, MessageSquare, 
  User, Building, Loader2, X 
} from 'lucide-react';
import { ticketApi, customerApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import '../styles/Tickets.css';

const Tickets = () => {
  const location = useLocation();
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchTerm(search);
    }
  }, [location.search]);
  const [newTicket, setNewTicket] = useState({
    customerId: '',
    title: '',
    description: '',
    priority: 0 // Low
  });
  const { user, isAdmin, isSales, isCustomer } = useAuth();
  const { addNotification } = useNotifications();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      let ticketsRes;
      if (isCustomer) {
        // Find customer associated with this user
        const allCustomers = await customerApi.getAll();
        const myCustomer = allCustomers.data.find(c => c.userId === user.id);
        if (myCustomer) {
          ticketsRes = await ticketApi.getByCustomerId(myCustomer.id);
        } else {
          ticketsRes = { data: [] };
        }
      } else {
        ticketsRes = await ticketApi.getAll();
      }
      
      const customersRes = await customerApi.getAll();
      setCustomers(customersRes.data);
      setTickets(ticketsRes.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      let customerId = newTicket.customerId;
      if (isCustomer) {
        const allCustomers = await customerApi.getAll();
        const myCustomer = allCustomers.data.find(c => c.userId === user.id);
        if (!myCustomer) {
          alert("No customer account found for your user. Please contact admin.");
          return;
        }
        customerId = myCustomer.id;
      } else if (!customerId) {
        alert("Please select a customer.");
        return;
      }

      const response = await ticketApi.create({
        ...newTicket,
        customerId: parseInt(customerId)
      });

      // Add notification
      addNotification({
        title: 'New Ticket Created',
        message: `Ticket "${newTicket.title}" has been created and added to pending tasks.`,
        type: 'success'
      });

      setShowAddModal(false);
      fetchData();
      setNewTicket({ customerId: '', title: '', description: '', priority: 0 });
    } catch (error) {
      console.error('Error creating ticket:', error);
      alert(`System Error (v2): ${error.response?.data?.error || "Failed to create ticket. Check if the customer exists."}`);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 0: return <Clock className="text-orange" size={16} />; // Open
      case 1: return <AlertCircle className="text-blue" size={16} />; // InProgress
      case 2: return <CheckCircle className="text-green" size={16} />; // Closed
      default: return <Clock size={16} />;
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 0: return 'Low';
      case 1: return 'Medium';
      case 2: return 'High';
      case 3: return 'Urgent';
      default: return 'Low';
    }
  };

  const filteredTickets = tickets.filter(t => 
    t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="tickets-page">
      <div className="page-header">
        <div className="search-bar">
          <Search size={20} />
          <input 
            type="text" 
            placeholder="Search tickets..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="add-btn" onClick={() => setShowAddModal(true)}>
          <Plus size={20} />
          <span>New Ticket</span>
        </button>
      </div>

      {loading ? (
        <div className="loading-state">
          <Loader2 className="animate-spin" size={40} />
          <p>Loading tickets...</p>
        </div>
      ) : (
        <div className="tickets-list">
          {filteredTickets.length === 0 ? (
            <div className="empty-state card">
              <Ticket size={48} opacity={0.2} />
              <p>No tickets found</p>
            </div>
          ) : (
            filteredTickets.map(ticket => (
              <div key={ticket.id} className="ticket-card card">
                <div className="ticket-main">
                  <div className="ticket-status-col">
                    {getStatusIcon(ticket.status)}
                  </div>
                  <div className="ticket-content-col">
                    <div className="ticket-header">
                      <h3>{ticket.title}</h3>
                      <span className={`priority-badge p-${ticket.priority}`}>
                        {getPriorityLabel(ticket.priority)}
                      </span>
                    </div>
                    <p className="ticket-desc">{ticket.description}</p>
                    <div className="ticket-meta">
                      <div className="meta-item">
                        <Building size={14} />
                        <span>{ticket.customer?.companyName || 'Unknown Customer'}</span>
                      </div>
                      <div className="meta-item">
                        <User size={14} />
                        <span>{ticket.assignedToUser?.name || 'Unassigned'}</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={14} />
                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ticket-actions">
                  <button className="action-btn">
                    <MessageSquare size={18} />
                    <span>View Replies</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content card">
            <div className="modal-header-with-close">
              <h2>Create New Ticket</h2>
              <button className="modal-close-x" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleCreateTicket}>
              <div className="form-grid">
                {!isCustomer && (
                  <div className="form-group full-width">
                    <label>Customer</label>
                    <select 
                      required 
                      value={newTicket.customerId}
                      onChange={(e) => setNewTicket({...newTicket, customerId: e.target.value})}
                    >
                      <option value="">Select a customer</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.companyName}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="form-group full-width">
                  <label>Title</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Brief summary of the issue"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Priority</label>
                  <select 
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({...newTicket, priority: parseInt(e.target.value)})}
                  >
                    <option value={0}>Low</option>
                    <option value={1}>Medium</option>
                    <option value={2}>High</option>
                    <option value={3}>Urgent</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="Provide detailed information about the problem"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tickets;
