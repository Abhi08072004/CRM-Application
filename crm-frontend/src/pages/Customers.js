import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Plus, Search, UserPlus, Mail, Phone, 
  MapPin, Trash2, Edit, Loader2, X 
} from 'lucide-react';
import { customerApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import '../styles/Customers.css';

const Customers = () => {
  const location = useLocation();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { addNotification } = useNotifications();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchTerm(search);
    }
  }, [location.search]);
  const [newCustomer, setNewCustomer] = useState({
    companyName: '',
    address: '',
    phone: '',
  });
  const { isAdmin, isSales, user } = useAuth();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await customerApi.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userId = user?.id || user?.Id;
      if (!userId) {
        alert("Session error: User ID not found. Please logout and login again.");
        return;
      }

      const payload = {
        companyName: newCustomer.companyName,
        address: newCustomer.address,
        phone: newCustomer.phone,
        userId: 0 // Backend will fill this from JWT
      };
      
      console.log('Sending Customer Payload:', payload);

      await customerApi.create(payload);
      
      console.log('Customer created successfully');
      
      try {
        addNotification({
          title: 'Customer Added',
          message: `${newCustomer.companyName} has been added successfully.`,
          type: 'success'
        });
      } catch (notifError) {
        console.warn('Failed to add notification:', notifError);
      }

      setShowAddModal(false);
      setNewCustomer({ companyName: '', address: '', phone: '' });
      await fetchCustomers(); // Refresh list
    } catch (error) {
      console.error('FULL ERROR OBJECT:', error);
      console.error('ERROR RESPONSE:', error.response);
      
      let errorMsg = "Failed to create customer.";
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        const data = error.response.data;
        if (typeof data === 'string') {
          errorMsg = data;
        } else if (data && data.error) {
          errorMsg = data.error;
        } else if (data && data.errors) {
          // Handle ASP.NET validation errors
          errorMsg = Object.values(data.errors).flat().join('\n');
        } else if (data && data.title) {
          errorMsg = data.title;
        }
      } else if (error.request) {
        // The request was made but no response was received
        errorMsg = "No response from server. Please check if the backend is running.";
      } else {
        // Something happened in setting up the request that triggered an Error
        errorMsg = error.message;
      }
      
      alert(`System Error (v3): ${errorMsg || "Failed to create customer."}`);
    } finally {
        setLoading(false);
      }
    };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;
    try {
      await customerApi.delete(id);
      fetchCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="customers-page">
      <div className="page-header">
        <div className="search-bar">
          <Search size={20} />
          <input 
            type="text" 
            placeholder="Search customers..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {(isAdmin || isSales) && (
          <button className="add-btn" onClick={() => setShowAddModal(true)}>
            <UserPlus size={20} />
            <span>Add Customer</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">
          <Loader2 className="animate-spin" size={40} />
          <p>Loading customers...</p>
        </div>
      ) : (
        <div className="customers-grid">
          {filteredCustomers.map(customer => (
            <div key={customer.id} className="customer-card card">
              <div className="card-header">
                <div className="customer-avatar">{customer.companyName?.charAt(0)}</div>
                <div className="header-actions">
                  {isAdmin && (
                    <button className="action-btn delete" onClick={() => handleDelete(customer.id)}>
                      <Trash2 size={16} />
                    </button>
                  )}
                  <button className="action-btn edit">
                    <Edit size={16} />
                  </button>
                </div>
              </div>
              <div className="card-body">
                <h3>{customer.companyName}</h3>
                <p className="industry">{customer.status || 'Active'}</p>
                <div className="contact-info">
                  <div className="info-item">
                    <MapPin size={14} />
                    <span>{customer.address || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <Phone size={14} />
                    <span>{customer.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>
              <div className="card-footer">
                <button className="view-details">View Details</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content card">
            <div className="modal-header-with-close">
              <h2>Add New Customer</h2>
              <button className="modal-close-x" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddCustomer}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Company Name</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Enter company name"
                    value={newCustomer.companyName}
                    onChange={(e) => setNewCustomer({...newCustomer, companyName: e.target.value})}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Address</label>
                  <textarea 
                    required
                    rows={3}
                    placeholder="Enter full business address"
                    value={newCustomer.address}
                    onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Phone Number</label>
                  <input 
                    type="text" 
                    placeholder="e.g. +1 (555) 000-0000"
                    value={newCustomer.phone}
                    onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
