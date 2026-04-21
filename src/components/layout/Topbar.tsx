import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './Topbar.css';

export default function Topbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { username, logout, trainingJob } = useAppStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="topbar glass-panel animate-slide-in-down">
      <div className="topbar-left">
        <div className="topbar-brand" onClick={() => navigate('/app/dashboard')}>
          <div className="brand-logo">🌌</div>
          <div className="brand-text">
            <span className="brand-name">GNN.VISION</span>
            <span className="brand-version">PLATFORM</span>
          </div>
        </div>

        <div className="topbar-main-nav">
          <Link to="/app/dashboard" className={`main-nav-item ${location.pathname.includes('/dashboard') ? 'active' : ''}`}>
            🏠 Dashboard
          </Link>
          <Link to="/app/explorer" className={`main-nav-item ${location.pathname.includes('/explorer') ? 'active' : ''}`}>
            🔭 Explorer
          </Link>
          <Link to="/app/community" className={`main-nav-item ${location.pathname.includes('/community') ? 'active' : ''}`}>
            🌐 Community
          </Link>
          {/* PHỤC HỒI PROFILE */}
          <Link to="/app/profile" className={`main-nav-item ${location.pathname.includes('/profile') ? 'active' : ''}`}>
            👤 Profile
          </Link>
        </div>
      </div>

      <div className="topbar-right">
        {trainingJob && (trainingJob.status === 'running' || trainingJob.status === 'completed') && (
          <div className={`training-indicator ${trainingJob.status}`} onClick={() => navigate('/app/explorer')}>
            <span className={`pulse-dot ${trainingJob.status === 'running' ? 'pulse-dot--active' : ''}`} />
            <span className="training-label">
              {trainingJob.status === 'running' 
                ? `Training ${Math.round((trainingJob.currentEpoch / trainingJob.totalEpochs) * 100)}%`
                : 'Job Completed'
              }
            </span>
          </div>
        )}
        
        <div className="topbar-actions">
          <button className="topbar-icon-btn" title="Admin Portal" onClick={() => navigate('/admin/dashboard')}>🛡️</button>
          <div className="topbar-user" onClick={handleLogout}>
            <div className="user-avatar">
              {username ? username.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="user-name">{username || 'User'}</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
