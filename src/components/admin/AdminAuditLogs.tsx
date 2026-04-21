import React, { useState } from 'react';
import './AdminCommon.css';

interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  ip: string;
}

const MOCK_LOGS: AuditLog[] = [
  { id: '1', timestamp: '2026-04-20 14:32:01', actor: 'superadmin', action: 'CREATE_ORG', target: 'Zeta AI', ip: '192.168.1.45' },
  { id: '2', timestamp: '2026-04-20 14:30:15', actor: 'minh.nguyen', action: 'LOGIN_SUCCESS', target: 'Session #892', ip: '203.112.4.12' },
  { id: '3', timestamp: '2026-04-20 14:28:44', actor: 'superadmin', action: 'UPDATE_QUOTA', target: 'Acme Corp', ip: '192.168.1.45' },
  { id: '4', timestamp: '2026-04-20 14:25:30', actor: 'huyen.le', action: 'DELETE_DATASET', target: 'old_graph_v1', ip: '1.2.3.4' },
  { id: '5', timestamp: '2026-04-20 14:22:12', actor: 'superadmin', action: 'SUSPEND_USER', target: 'bad.user@spam.com', ip: '192.168.1.45' },
];

export default function AdminAuditLogs() {
  const [logs] = useState<AuditLog[]>(MOCK_LOGS);

  return (
    <div className="admin-view animate-fade-in">
      <div className="view-header">
        <div>
          <h2 className="view-title">Audit Logs</h2>
          <p className="view-subtitle">Traceability of all sensitive actions in the system.</p>
        </div>
        <div className="view-actions">
          <input type="text" className="admin-input" placeholder="Search by actor or action..." />
          <button className="neon-btn neon-btn--sm"><span>Export CSV</span></button>
        </div>
      </div>

      <div className="admin-table-container glass-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td className="mono text-xs">{log.timestamp}</td>
                <td><span className="actor-tag">{log.actor}</span></td>
                <td><code className="action-code">{log.action}</code></td>
                <td>{log.target}</td>
                <td className="mono text-muted">{log.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="log-filtering mt-24">
        <div className="glass-panel p-20 flex-row gap-24">
          <div className="filter-group">
            <label className="text-muted text-xs block mb-4">EVENT TYPE</label>
            <select className="admin-select">
              <option>All Events</option>
              <option>Auth Events</option>
              <option>Org Events</option>
              <option>Data Events</option>
            </select>
          </div>
          <div className="filter-group">
            <label className="text-muted text-xs block mb-4">TIME RANGE</label>
            <select className="admin-select">
              <option>Last 24 Hours</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
