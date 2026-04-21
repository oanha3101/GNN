import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import ProjectForm from '../forms/ProjectForm';
import './ProfilePage.css';

export default function ProfilePage() {
  const { username, projects, starredProjectIds, communityPosts, selectProject, deleteProject } = useAppStore();

  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = React.useState(false);

  const myProjects = projects.filter(p => p.owner === (username || 'Minh'));
  const starredPosts = communityPosts.filter(p => starredProjectIds.includes(p.id));

  return (
    <div className="profile-page">
      <header className="profile-hero animate-fade-in">
        <div className="profile-info">
          <div className="profile-avatar">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username || 'Minh'}`} alt="Avatar" />
          </div>
          <div className="profile-text">
            <h1>{username || 'Minh'}</h1>
            <p className="profile-bio">GNN Researcher & AI Engineer. Đang tối ưu hóa các kiến trúc GAT cho mạng lưới tài chính.</p>
            <div className="profile-stats">
              <div className="p-stat">
                <span className="p-val">{myProjects.length}</span>
                <span className="p-lab">Dự án</span>
              </div>
              <div className="p-stat">
                <span className="p-val">{starredProjectIds.length}</span>
                <span className="p-lab">Đã thả sao</span>
              </div>
              <div className="p-stat">
                <span className="p-val">1.2k</span>
                <span className="p-lab">Người theo dõi</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="profile-content">
        <div className="profile-main">
          <section className="profile-section">
            <div className="section-header">
              <h2>Dự án của tôi</h2>
              <button className="btn-solid btn-sm" onClick={() => setShowCreateModal(true)}>+ Project mới</button>
            </div>
            <div className="projects-list">
              {myProjects.map(project => (
                <div 
                  key={project.id} 
                  className="mini-project-card glass-panel"
                >
                  <div className="mp-info">
                    <h3>{project.name}</h3>
                    <p>{project.description.substring(0, 80)}...</p>
                  </div>
                  <div className="mp-meta">
                    <span className="mp-acc">{(project.bestAccuracy ? project.bestAccuracy * 100 : 0).toFixed(1)}%</span>
                    <span className="mp-tag">{project.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}</span>
                  </div>
                  <div className="mp-actions">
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
              ))}
            </div>
          </section>

          {showCreateModal && (
            <ProjectForm onClose={() => setShowCreateModal(false)} />
          )}

          <section className="profile-section">
            <div className="section-header">
              <h2>Bài viết đã lưu</h2>
            </div>
            <div className="starred-list">
              {starredPosts.map(post => (
                <div key={post.id} className="starred-item glass-panel">
                  <div className="si-content">
                    <h4>{post.title}</h4>
                    <span className="si-author">by {post.author}</span>
                  </div>
                  <button className="star-btn active">⭐</button>
                </div>
              ))}
              {starredPosts.length === 0 && <p className="empty-hint">Bạn chưa thả sao bài viết nào.</p>}
            </div>
          </section>
        </div>

        <aside className="profile-sidebar">
          <div className="activity-feed glass-panel">
            <h3>Hoạt động gần đây</h3>
            <div className="feed-items">
              <div className="feed-item">
                <span className="feed-icon">🚀</span>
                <p>Đã hoàn thành training <strong>GCN_v2</strong> đạt 94% acc.</p>
                <span className="feed-time">2 giờ trước</span>
              </div>
              <div className="feed-item">
                <span className="feed-icon">⭐</span>
                <p>Đã thả sao dự án <strong>ProteinLinker</strong>.</p>
                <span className="feed-time">5 giờ trước</span>
              </div>
              <div className="feed-item">
                <span className="feed-icon">📁</span>
                <p>Đã tạo project mới <strong>FraudDetection_v1</strong>.</p>
                <span className="feed-time">Yesterday</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
