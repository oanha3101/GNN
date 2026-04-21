import React, { useState } from 'react';
import './AdminCommon.css';

interface Job {
  id: string;
  org: string;
  model: string;
  task: string;
  status: 'Running' | 'Queued' | 'Completed' | 'Failed';
  gpu: string;
  progress: number;
}

const MOCK_JOBS: Job[] = [
  { id: 'abc123', org: 'Acme Corp', model: 'GCN', task: 'Node Cls', status: 'Running', gpu: 'GPU-01', progress: 45 },
  { id: 'def456', org: 'Beta Lab', model: 'GAT', task: 'Link Pred', status: 'Running', gpu: 'GPU-02', progress: 12 },
  { id: 'ghi789', org: 'Gamma Inc', model: 'HAN', task: 'Graph Cls', status: 'Queued', gpu: '—', progress: 0 },
  { id: 'jkl012', org: 'Acme Corp', model: 'GraphSAGE', task: 'Node Cls', status: 'Queued', gpu: '—', progress: 0 },
  { id: 'mno345', org: 'Beta Lab', model: 'GIN', task: 'Link Pred', status: 'Failed', gpu: 'GPU-01', progress: 88 },
];

export default function AdminJobQueue() {
  const [jobs] = useState<Job[]>(MOCK_JOBS);

  return (
    <div className="admin-view animate-fade-in">
      <div className="view-header">
        <div>
          <h2 className="view-title">Job Queue Monitor</h2>
          <p className="view-subtitle">Live status of all training jobs across the platform.</p>
        </div>
        <div className="view-actions">
          <span className="auto-refresh">🔄 Auto-refresh: ON</span>
          <button className="neon-btn neon-btn--sm neon-btn--danger"><span>Stop All Jobs</span></button>
        </div>
      </div>

      <div className="admin-table-container glass-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Organization</th>
              <th>Model/Task</th>
              <th>Status</th>
              <th>GPU</th>
              <th>Progress</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job.id}>
                <td className="mono">{job.id}</td>
                <td>{job.org}</td>
                <td>
                  <div className="flex-col">
                    <span className="font-bold">{job.model}</span>
                    <span className="text-muted text-xs">{job.task}</span>
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${job.status.toLowerCase()}`}>
                    {job.status}
                  </span>
                </td>
                <td className="mono">{job.gpu}</td>
                <td>
                  <div className="progress-mini-track">
                    <div className="progress-mini-fill" style={{ width: `${job.progress}%` }}></div>
                  </div>
                  <span className="text-xs">{job.progress}%</span>
                </td>
                <td className="text-right">
                  <button className="action-icon-btn" title="View Logs">📜</button>
                  <button className="action-icon-btn text-danger" title="Kill Job">⏹</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="queue-stats grid-3 mt-24">
        <div className="glass-panel p-20 text-center">
          <h4 className="text-muted mb-8">QUEUED</h4>
          <span className="stat-large">8</span>
        </div>
        <div className="glass-panel p-20 text-center border-accent">
          <h4 className="text-muted mb-8">RUNNING</h4>
          <span className="stat-large text-accent">3</span>
        </div>
        <div className="glass-panel p-20 text-center">
          <h4 className="text-muted mb-8">FAILED (24H)</h4>
          <span className="stat-large text-danger">2</span>
        </div>
      </div>
    </div>
  );
}
