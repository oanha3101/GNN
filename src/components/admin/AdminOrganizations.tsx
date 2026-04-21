import React, { useState } from 'react';
import './AdminCommon.css';

interface Org {
  id: string;
  name: string;
  plan: 'Free' | 'Starter' | 'Pro' | 'Enterprise';
  status: 'Active' | 'Suspended';
  members: number;
  gpuHours: number;
  storage: string;
}

const MOCK_ORGS: Org[] = [
  { id: '1', name: 'Acme Corporation', plan: 'Enterprise', status: 'Active', members: 42, gpuHours: 1250, storage: '450GB' },
  { id: '2', name: 'Beta Lab', plan: 'Pro', status: 'Active', members: 12, gpuHours: 450, storage: '120GB' },
  { id: '3', name: 'Gamma Inc', plan: 'Starter', status: 'Active', members: 5, gpuHours: 80, storage: '25GB' },
  { id: '4', name: 'Delta University', plan: 'Enterprise', status: 'Suspended', members: 150, gpuHours: 0, storage: '800GB' },
  { id: '5', name: 'Epsilon AI', plan: 'Pro', status: 'Active', members: 8, gpuHours: 210, storage: '60GB' },
];

export default function AdminOrganizations() {
  const [orgs] = useState<Org[]>(MOCK_ORGS);

  return (
    <div className="admin-view animate-fade-in">
      <div className="view-header">
        <div>
          <h2 className="view-title">Organizations</h2>
          <p className="view-subtitle">Manage tenants, quotas, and subscription plans.</p>
        </div>
        <button className="neon-btn neon-btn--sm"><span>+ Create Organization</span></button>
      </div>

      <div className="admin-table-container glass-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Org Name</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Members</th>
              <th>GPU Usage</th>
              <th>Storage</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orgs.map(org => (
              <tr key={org.id}>
                <td className="font-bold">{org.name}</td>
                <td><span className={`plan-badge ${org.plan.toLowerCase()}`}>{org.plan}</span></td>
                <td><span className={`status-dot ${org.status.toLowerCase()}`}></span> {org.status}</td>
                <td>{org.members}</td>
                <td>{org.gpuHours}h</td>
                <td>{org.storage}</td>
                <td className="text-right">
                  <button className="action-icon-btn">👁️</button>
                  <button className="action-icon-btn">⚙️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="org-quota-preview grid-2 mt-24">
        <div className="glass-panel p-24">
          <h3>Quota Configuration — Acme Corp</h3>
          <div className="quota-form mt-16">
            <div className="quota-item">
              <label>GPU Hours/Month</label>
              <div className="range-with-val">
                <input type="range" min="0" max="5000" defaultValue="1250" />
                <span>1250h</span>
              </div>
            </div>
            <div className="quota-item">
              <label>Max Workspaces</label>
              <input type="number" className="admin-input" defaultValue="20" />
            </div>
            <button className="neon-btn neon-btn--sm mt-16"><span>Save Changes</span></button>
          </div>
        </div>
        <div className="glass-panel p-24">
          <h3>Subscription Insight</h3>
          <div className="insight-chart-placeholder">
            {/* Visual representation of MRR or growth */}
            <div className="chart-bar-horizontal" style={{ width: '80%' }}></div>
            <div className="chart-bar-horizontal" style={{ width: '60%' }}></div>
            <div className="chart-bar-horizontal" style={{ width: '95%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
