import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './CommunityExplorer.css';

export default function CommunityExplorer() {
  const { communityPosts, starProject, starredProjectIds, selectProject, selectModel, selectDataset } = useAppStore();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filteredPosts = communityPosts.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.projectName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="community-explorer">
      <header className="community-header">
        <div className="header-content">
          <h1>Cộng đồng GNN Vision</h1>
          <p>Khám phá, chia sẻ và tải về các mô hình SOTA từ những nhà nghiên cứu hàng đầu.</p>
        </div>
        <div className="community-search">
          <input 
            type="text" 
            placeholder="Tìm kiếm dự án, mô hình hoặc tác giả..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cosmic-input"
          />
        </div>
      </header>

      <div className="community-grid">
        {filteredPosts.map(post => {
          const isStarred = starredProjectIds.includes(post.id);
          return (
            <div key={post.id} className="post-card glass-panel animate-fade-in">
              <div className="post-top">
                <div className="author-info">
                  <img src={post.authorAvatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Minh'} alt={post.author} />
                  <div>
                    <span className="author-name">{post.author}</span>
                    <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="accuracy-badge">
                  <span className="acc-label">Best Acc</span>
                  <span className="acc-value">{(post.accuracy * 100).toFixed(1)}%</span>
                </div>
              </div>

              <div className="post-body">
                <h3>{post.title}</h3>
                <p className="project-ref">📁 {post.projectName}</p>
                <p className="post-desc">{post.content}</p>
                <div className="post-tags">
                  {post.tags.map(tag => (
                    <span key={tag} className="tag">#{tag}</span>
                  ))}
                </div>
              </div>

              <div className="post-footer">
                <div className="post-stats">
                  <button 
                    className={`stat-btn star ${isStarred ? 'active' : ''}`}
                    onClick={() => starProject(post.id)}
                  >
                    {isStarred ? '⭐' : '☆'} {post.stars + (isStarred ? 1 : 0)}
                  </button>
                  <span className="stat-item">📥 {post.downloads}</span>
                </div>
                <div className="post-actions">
                  <button 
                    className="btn-ghost btn-sm"
                    onClick={() => {
                      // Navigate to project detail if it exists in store or just show summary
                      navigate(`/app/explorer`);
                    }}
                  >
                    View Project
                  </button>
                  <button 
                    className="btn-solid btn-sm"
                    onClick={() => {
                      // Set up a quick run with this model/task
                      // Logic: Select model, select dataset (if public), go to explorer
                      navigate(`/app/explorer`);
                    }}
                  >
                    🚀 New Run
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
