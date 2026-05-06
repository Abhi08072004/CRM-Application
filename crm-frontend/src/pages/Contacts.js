import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  UserPlus, Search, Mail, Phone, 
  Briefcase, Building, Loader2, Plus, 
  Trash2, Edit, MessageSquare, X 
} from 'lucide-react';
import { contactApi, customerApi, emailApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import '../styles/Contacts.css';

const Contacts = () => {
  const location = useLocation();
  const [contacts, setContacts] = useState([]);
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
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    customerId: ''
  });
  const { isAdmin, isSales } = useAuth();

  useEffect(() => {
    fetchCustomers();
    fetchAllContacts();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await customerApi.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchAllContacts = async () => {
    setLoading(true);
    try {
      const customerRes = await customerApi.getAll();
      const allContacts = [];
      for (const customer of customerRes.data) {
        try {
          const contactRes = await contactApi.getByCustomerId(customer.id);
          if (contactRes.data && Array.isArray(contactRes.data)) {
            allContacts.push(...contactRes.data.map(c => ({ ...c, companyName: customer.companyName })));
          }
        } catch (err) {
          console.warn(`Could not fetch contacts for customer ${customer.id}:`, err);
        }
      }
      setContacts(allContacts);
    } catch (error) {
      console.error('Error fetching all contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newContact.customerId) {
      alert('Please select a customer');
      return;
    }
    try {
      await contactApi.create({
        ...newContact,
        customerId: parseInt(newContact.customerId)
      });
      setShowAddModal(false);
      fetchAllContacts();
      setNewContact({ name: '', email: '', phone: '', position: '', customerId: '' });
    } catch (error) {
      console.error('Error adding contact:', error);
      alert(`System Error (v2): ${error.response?.data?.error || "Failed to add contact. Please try again."}`);
    }
  };

  const handleSendEmail = async (email) => {
    const subject = prompt("Enter email subject:");
    const body = prompt("Enter email body:");
    if (subject && body) {
      try {
        await emailApi.send({ to: email, subject, body });
        alert("Email sent successfully!");
      } catch (error) {
        alert("Failed to send email. Check console for details.");
      }
    }
  };

  const filteredContacts = contacts.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="contacts-page">
      <div className="page-header">
        <div className="header-filters">
          <div className="search-bar full-width">
            <Search size={20} />
            <input 
              type="text" 
              placeholder="Search contacts across all customers..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        {(isAdmin || isSales) && (
          <button className="add-btn" onClick={() => setShowAddModal(true)}>
            <UserPlus size={20} />
            <span>Add Contact</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="loading-state">
          <Loader2 className="animate-spin" size={40} />
          <p>Loading contacts...</p>
        </div>
      ) : (
        <div className="contacts-grid">
          {filteredContacts.length === 0 ? (
            <div className="empty-state card">
              <UserPlus size={48} opacity={0.2} />
              <p>No contacts found. {searchTerm ? 'Try a different search.' : 'Add your first contact!'}</p>
            </div>
          ) : (
            filteredContacts.map(contact => (
              <div key={contact.id} className="contact-card card">
                <div className="contact-header">
                  <div className="contact-avatar">{contact.name?.charAt(0)}</div>
                  <div className="contact-title">
                    <h3>{contact.name}</h3>
                    <p className="position">{contact.position || 'No Position'}</p>
                  </div>
                </div>
                <div className="contact-body">
                  <div className="info-item">
                    <Building size={14} />
                    <span>{contact.companyName || 'Loading...'}</span>
                  </div>
                  <div className="info-item">
                    <Mail size={14} />
                    <span>{contact.email}</span>
                  </div>
                  <div className="info-item">
                    <Phone size={14} />
                    <span>{contact.phone || 'N/A'}</span>
                  </div>
                </div>
                <div className="contact-footer">
                  <button className="action-btn email" onClick={() => handleSendEmail(contact.email)}>
                    <Mail size={16} />
                    <span>Send Email</span>
                  </button>
                  <button className="action-btn view">
                    <MessageSquare size={16} />
                    <span>History</span>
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
              <h2>Add New Contact</h2>
              <button className="modal-close-x" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddContact}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Customer</label>
                  <select 
                    required 
                    value={newContact.customerId}
                    onChange={(e) => setNewContact({...newContact, customerId: e.target.value})}
                  >
                    <option value="">Select a customer</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.companyName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    required 
                    value={newContact.name}
                    onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    required 
                    value={newContact.email}
                    onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input 
                    type="text" 
                    value={newContact.phone}
                    onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Position</label>
                  <input 
                    type="text" 
                    value={newContact.position}
                    onChange={(e) => setNewContact({...newContact, position: e.target.value})}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Contact</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;
