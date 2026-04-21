import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import ProjectForm from '../forms/ProjectForm';
import './UserDashboard.css';

export default function UserDashboard() {
  const { username, projects, deleteProject, selectProject, starredProjectIds } = useAppStore();
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  const myProjects = projects.filter(p => p.owner === (username || 'Minh'));
  const starredCount = starredProjectIds.length;

  return (
    <div className="user-dashboard">
      <header className="dashboard-hero">
        <h1>Chào buổi sáng, {username || 'Minh'} 👋</h1>
        <p>Bạn có 2 job đang chạy và 1 job vừa hoàn thành.</p>
        
        <div className="hero-actions mt-16">
          <button className="btn-solid" onClick={() => setShowCreateModal(true)}>
            ➕ Tạo dự án mới
          </button>
          <button className="btn-ghost" onClick={() => navigate('/app/datasets')}>
            📂 Quản lý Dataset
          </button>
        </div>
        
        <div className="summary-grid">
          <div className="summary-card">
            <span className="summary-val">{myProjects.length}</span>
            <span className="summary-lab">Dự án của tôi</span>
          </div>
          <div className="summary-card">
            <span className="summary-val">{starredCount}</span>
            <span className="summary-lab">Dự án đã Star</span>
          </div>
          <div className="summary-card">
            <span className="summary-val">8</span>
            <span className="summary-lab">Datasets</span>
          </div>
          <div className="summary-card">
            <span className="summary-val">92%</span>
            <span className="summary-lab">Best Acc</span>
          </div>
        </div>
      </header>

      <section className="recent-jobs-section">
        <div className="section-header">
          <h2>Dự án gần đây</h2>
          <button className="text-link" onClick={() => navigate('/app/profile')}>Xem tất cả →</button>
        </div>
        
        <div className="jobs-list glass-panel">
          {myProjects.length > 0 ? myProjects.slice(0, 5).map(project => (
            <div key={project.id} className="job-row project-row">
              <div className="job-info">
                <span className="job-name">{project.name}</span>
                <span className="project-dataset-tag">📁 {project.datasetId.replace('ds_', '')}</span>
                <span className="project-runs-tag">🏃 {project.runs.length} runs</span>
              </div>
              <div className="project-meta">
                <span className="project-date">Cập nhật: {new Date(project.updatedAt).toLocaleDateString()}</span>
                {project.bestAccuracy && <span className="project-acc">🎯 {(project.bestAccuracy * 100).toFixed(1)}%</span>}
              </div>
              <div className="project-actions">
                <button 
                  className="btn-action-sm"
                  onClick={() => {
                    selectProject(project.id);
                    navigate(`/app/project/${project.id}`);
                  }}
                >
                  View
                </button>
                <button className="btn-action-sm outline" onClick={() => deleteProject(project.id)}>
                  Delete
                </button>
              </div>
            </div>
          )) : (
            <div className="empty-projects-state">
              <p>Bạn chưa có dự án nào. Hãy tạo một dự án mới để bắt đầu nghiên cứu!</p>
            </div>
          )}
        </div>
      </section>

      {showCreateModal && (
        <ProjectForm onClose={() => setShowCreateModal(false)} />
      )}

      <div className="dashboard-lower-grid">
        <div className="quick-datasets glass-panel">
          <h3>Quick Access Datasets</h3>
          <div className="dataset-chips">
            <div className="dataset-chip" onClick={() => navigate('/app/explorer')}>fraud_net.csv</div>
            <div className="dataset-chip" onClick={() => navigate('/app/explorer')}>social_2k.json</div>
            <div className="dataset-chip" onClick={() => navigate('/app/explorer')}>drug_graph.graphml</div>
            <div className="dataset-chip upload" onClick={() => navigate('/app/explorer')}>+ Upload</div>
          </div>
        </div>
        <div className="activity-chart glass-panel">
          <h3>Workspace Activity</h3>
          <div className="mini-chart-placeholder">
            {/* Visual representation of a simple activity chart */}
            <div className="chart-bar" style={{ height: '40%' }}></div>
            <div className="chart-bar" style={{ height: '70%' }}></div>
            <div className="chart-bar" style={{ height: '50%' }}></div>
            <div className="chart-bar" style={{ height: '90%' }}></div>
            <div className="chart-bar" style={{ height: '60%' }}></div>
            <div className="chart-bar" style={{ height: '80%' }}></div>
            <div className="chart-bar" style={{ height: '45%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
