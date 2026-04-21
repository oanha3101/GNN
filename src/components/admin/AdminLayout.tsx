import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './AdminLayout.css';
import AdminOrganizations from './AdminOrganizations';
import AdminJobQueue from './AdminJobQueue';
import AdminAuditLogs from './AdminAuditLogs';

export default function AdminLayout() {
  const { logout, username } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <span className="logo-icon">🌌</span>
          <span className="logo-text">GNN Admin</span>
        </div>
        
        <nav className="admin-nav">
          <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>📊 Dashboard</NavLink>
          <NavLink to="/admin/organizations" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>🏢 Organizations</NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>👥 Users</NavLink>
          <NavLink to="/admin/jobs" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>⚙️ Job Queue</NavLink>
          <NavLink to="/admin/resources" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>🖥️ Resources</NavLink>
          <NavLink to="/admin/templates" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>📦 Templates</NavLink>
          <NavLink to="/admin/audit" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>📋 Audit Logs</NavLink>
        </nav>

        <div className="admin-status">
          <div className="status-item"><span className="dot green"></span> API: OK</div>
          <div className="status-item"><span className="dot orange"></span> GPU: 76%</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div className="breadcrumb">Admin / Portal</div>
          <div className="header-actions">
            <span className="notif-badge">🔔 5</span>
            <span className="user-profile">👤 {username || 'Super Admin'}</span>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        <div className="admin-content">
          <Routes>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="organizations" element={<AdminOrganizations />} />
            <Route path="jobs" element={<AdminJobQueue />} />
            <Route path="audit" element={<AdminAuditLogs />} />
            <Route path="*" element={<AdminDashboard />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function AdminDashboard() {
  return (
    <div className="admin-dashboard-view">
      <div className="stat-cards">
        <div className="stat-card">
          <h3>24 Organizations</h3>
          <span className="trend positive">↑ 3 today</span>
        </div>
        <div className="stat-card">
          <h3>187 Users</h3>
          <span className="trend positive">↑ 8 today</span>
        </div>
        <div className="stat-card">
          <h3>12 Running Jobs</h3>
          <span className="trend">Stable</span>
        </div>
      </div>

      <div className="resource-monitor glass-panel">
        <div className="monitor-header">
          <h3>GPU Usage Timeline — Last 7 Days</h3>
          <span className="util-text">76% Utilized</span>
        </div>
        <div className="usage-bar-container">
          <div className="usage-bar" style={{ width: '76%' }}></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="grid-item glass-panel">
          <h3>Top Active Organizations</h3>
          <ul className="org-list">
            <li><span>1. Acme Corp</span> <strong>42h</strong></li>
            <li><span>2. Beta Lab</span> <strong>31h</strong></li>
            <li><span>3. Gamma Inc</span> <strong>28h</strong></li>
          </ul>
        </div>
        <div className="grid-item glass-panel">
          <h3>Recent Registrations</h3>
          <ul className="user-list">
            <li>minh.nguyen@example.com</li>
            <li>huyen.le@unilab.edu</li>
            <li>oanh.kim@pbl5.vn</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
