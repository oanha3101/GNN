import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import './ProfileSettings.css';

export default function ProfileSettings() {
  const { username } = useAppStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'api'>('profile');

  return (
    <div className="profile-settings animate-fade-in">
      <header className="ps-header">
        <h2 className="ps-title">User Settings</h2>
        <p className="ps-subtitle">Manage your personal information, security and API access.</p>
      </header>

      <div className="ps-container glass-panel">
        <aside className="ps-sidebar">
          <button className={`ps-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>👤 Profile Details</button>
          <button className={`ps-tab ${activeTab === 'security' ? 'active' : ''}`} onClick={() => setActiveTab('security')}>🔒 Security & Pass</button>
          <button className={`ps-tab ${activeTab === 'api' ? 'active' : ''}`} onClick={() => setActiveTab('api')}>🔑 API Keys</button>
        </aside>

        <main className="ps-content">
          {activeTab === 'profile' && (
            <div className="ps-tab-view animate-slide-in-right">
              <h3>Profile Information</h3>
              <div className="ps-avatar-section">
                <div className="ps-avatar-large">{username?.charAt(0).toUpperCase() || 'U'}</div>
                <div className="ps-avatar-actions">
                  <button className="neon-btn neon-btn--sm neon-btn--outline"><span>Change Avatar</span></button>
                  <p className="text-muted text-xs mt-8">JPG, GIF or PNG. Max size of 800K</p>
                </div>
              </div>

              <div className="ps-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" className="admin-input" defaultValue={username === 'admin' ? 'System Administrator' : 'GNN Researcher'} />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input type="email" className="admin-input" defaultValue={`${username}@gnn-vision.ai`} />
                  </div>
                </div>
                <div className="form-group mt-16">
                  <label>Bio / Research Focus</label>
                  <textarea className="admin-input" rows={4} placeholder="Tell us about your work with Graph Neural Networks..." defaultValue="Working on large-scale GNN visualizations and heterogeneous graph modeling." />
                </div>
                <button className="neon-btn mt-24"><span>Save Profile</span></button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="ps-tab-view animate-slide-in-right">
              <h3>Security Settings</h3>
              <div className="ps-form">
                <div className="form-group">
                  <label>Current Password</label>
                  <input type="password" className="admin-input" placeholder="••••••••" />
                </div>
                <div className="form-row mt-16">
                  <div className="form-group">
                    <label>New Password</label>
                    <input type="password" className="admin-input" />
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input type="password" className="admin-input" />
                  </div>
                </div>
                <button className="neon-btn mt-24"><span>Update Password</span></button>
              </div>

              <div className="ps-divider"></div>
              
              <div className="ps-danger-zone">
                <h4>Two-Factor Authentication</h4>
                <p className="text-muted text-sm">Add an extra layer of security to your account.</p>
                <button className="neon-btn neon-btn--sm neon-btn--outline mt-12"><span>Enable 2FA</span></button>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="ps-tab-view animate-slide-in-right">
              <div className="flex-row-between">
                <h3>Personal API Keys</h3>
                <button className="neon-btn neon-btn--sm"><span>+ New Key</span></button>
              </div>
              <p className="text-muted text-sm mb-24">Use these keys to access the GNN Vision API from your scripts.</p>
              
              <div className="api-key-item glass-panel">
                <div className="aki-info">
                  <span className="aki-name">Default Access Key</span>
                  <code className="aki-code">gnn_live_••••••••••••4f2a</code>
                  <span className="aki-date">Created 12 days ago</span>
                </div>
                <button className="action-icon-btn">🗑️</button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
