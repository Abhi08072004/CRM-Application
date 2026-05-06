import React, { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, 
  Camera, Edit2, Save, X, Briefcase, 
  Shield, CheckCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '+1 (555) 123-4567',
    address: '123 Business Ave, Tech City, TC 12345',
    designation: user?.role || ''
  });

  const handleSave = () => {
    // In a real app, this would call an API
    setIsEditing(false);
    alert('Profile updated successfully (Simulation)');
  };

  return (
    <div className="profile-page">
      <div className="profile-container card">
        <div className="profile-header">
          <div className="avatar-section">
            <div className="profile-avatar">
              {formData.name.charAt(0)}
              <button className="change-photo-btn">
                <Camera size={16} />
              </button>
            </div>
            <div className="name-section">
              <h2>{formData.name}</h2>
              <div className="role-badge">
                <Shield size={14} />
                <span>{formData.designation}</span>
              </div>
            </div>
          </div>
          <div className="header-actions">
            {isEditing ? (
              <>
                <button className="action-btn cancel" onClick={() => setIsEditing(false)}>
                  <X size={18} />
                  <span>Cancel</span>
                </button>
                <button className="action-btn save" onClick={handleSave}>
                  <Save size={18} />
                  <span>Save Changes</span>
                </button>
              </>
            ) : (
              <button className="action-btn edit" onClick={() => setIsEditing(true)}>
                <Edit2 size={18} />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        <div className="profile-content">
          <div className="info-grid">
            <div className="info-group">
              <label>
                <User size={16} />
                <span>Full Name</span>
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              ) : (
                <p>{formData.name}</p>
              )}
            </div>

            <div className="info-group">
              <label>
                <Mail size={16} />
                <span>Email Address</span>
              </label>
              {isEditing ? (
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              ) : (
                <p>{formData.email}</p>
              )}
            </div>

            <div className="info-group">
              <label>
                <Phone size={16} />
                <span>Phone Number</span>
              </label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              ) : (
                <p>{formData.phone}</p>
              )}
            </div>

            <div className="info-group">
              <label>
                <Briefcase size={16} />
                <span>Designation</span>
              </label>
              <div className="static-field">
                <p>{formData.designation}</p>
                <span className="locked-hint">(Managed by System)</span>
              </div>
            </div>

            <div className="info-group full-width">
              <label>
                <MapPin size={16} />
                <span>Office Address</span>
              </label>
              {isEditing ? (
                <textarea 
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              ) : (
                <p>{formData.address}</p>
              )}
            </div>
          </div>

          <div className="account-status">
            <div className="status-item">
              <CheckCircle size={20} className="text-green" />
              <div>
                <h4>Account Verified</h4>
                <p>Your account is fully verified and secure.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
