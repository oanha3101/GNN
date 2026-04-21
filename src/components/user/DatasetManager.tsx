import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './DatasetManager.css';

export default function DatasetManager() {
  const { datasets, selectDataset } = useAppStore();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDatasets = datasets.filter(ds => 
    ds.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTrain = (ds: any) => {
    selectDataset(ds);
    navigate('/app/explorer');
  };

  return (
    <div className="dataset-manager animate-fade-in">
      <div className="dm-header">
        <div>
          <h2 className="dm-title">Dataset Manager</h2>
          <p className="dm-subtitle">Manage, analyze and prepare your graph data.</p>
        </div>
        <button className="btn-solid">+ Upload Dataset</button>
      </div>

      <div className="dm-search-bar glass-panel">
        <span className="search-icon">🔍</span>
        <input 
          type="text" 
          placeholder="Search datasets by name or type..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="search-filters">
          <select><option>All Types</option><option>Homogeneous</option><option>Heterogeneous</option></select>
          <select><option>Recent</option><option>Largest</option></select>
        </div>
      </div>

      <div className="dm-list">
        {filteredDatasets.map(ds => (
          <div key={ds.id} className="dataset-card glass-panel">
            <div className="ds-card-left">
              <div className={`ds-status-indicator ${ds.id === 'ds-2' ? 'processing' : 'ready'}`}></div>
              <div className="ds-info">
                <h3 className="ds-name">{ds.name}</h3>
                <div className="ds-meta">
                  <span>{ds.numNodes.toLocaleString()} nodes</span>
                  <span className="separator">•</span>
                  <span>{ds.numEdges.toLocaleString()} edges</span>
                  <span className="separator">•</span>
                  <span className="ds-type-tag">{ds.id.includes('hetero') ? 'Heterogeneous' : 'Homogeneous'}</span>
                </div>
                <div className="ds-recom">
                  <span className="recom-label">Recommended:</span>
                  <span className="recom-tag">GCN</span>
                  <span className="recom-tag">GraphSAGE</span>
                </div>
              </div>
            </div>
            
            <div className="ds-card-right">
              {ds.id === 'ds-2' ? (
                <div className="ds-processing-info">
                  <span className="proc-text">Processing... 82%</span>
                  <div className="proc-bar"><div className="proc-fill" style={{ width: '82%' }}></div></div>
                </div>
              ) : (
                <div className="ds-actions">
                  <button className="btn-ghost" onClick={() => navigate('/app/explorer')}>👁 Preview</button>
                  <button className="btn-solid" onClick={() => handleTrain(ds)}>🚀 Train</button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="dm-templates mt-32">
        <h3 className="section-title">Template Library</h3>
        <div className="template-grid">
          {['🏦 Fraud Network', '👥 Social Graph', '🧬 Protein', '🏙️ Citation'].map(t => (
            <div key={t} className="template-item glass-panel">
              <span>{t}</span>
              <button className="use-template-btn">Use</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
