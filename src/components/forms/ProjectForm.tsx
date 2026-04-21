import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import './ProjectForm.css';

interface ProjectFormProps {
  onClose: () => void;
}

export default function ProjectForm({ onClose }: ProjectFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    task: 'node_classification',
    model: 'gcn',
    isPublic: false
  });

  const { createProject, selectedDataset } = useAppStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default to selected dataset if none specified
    const dsId = selectedDataset?.id || 'ds_social';
    createProject(formData.name, formData.description, dsId);
    onClose();
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="cosmic-form-card animate-slide-in-up" onClick={e => e.stopPropagation()}>
        <div className="form-header">
          <div className="form-title-group">
            <h2 className="form-title">Tạo dự án mới</h2>
            <p className="form-subtitle">Thiết lập các thông số cơ bản cho dự án GNN</p>
          </div>
          <button className="form-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="cosmic-form">
          <div className="form-section">
            <div className="input-group">
              <label className="input-label">Tên dự án</label>
              <input
                required
                type="text"
                className="cosmic-input"
                placeholder="Ví dụ: Cora Node Classification"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Mô tả</label>
              <textarea
                className="cosmic-input cosmic-textarea"
                placeholder="Mô tả ngắn gọn về mục tiêu dự án..."
                rows={4}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">GNN Task</label>
              <select 
                className="cosmic-input cosmic-select"
                value={formData.task}
                onChange={e => setFormData({ ...formData, task: e.target.value })}
              >
                <option value="node_classification">Node Classification</option>
                <option value="link_prediction">Link Prediction</option>
                <option value="graph_classification">Graph Classification</option>
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Mô hình mặc định</label>
              <select 
                className="cosmic-input cosmic-select"
                value={formData.model}
                onChange={e => setFormData({ ...formData, model: e.target.value })}
              >
                <option value="gcn">Graph Convolutional Network (GCN)</option>
                <option value="gat">Graph Attention Network (GAT)</option>
                <option value="graphsage">GraphSAGE</option>
              </select>
            </div>
          </div>

          <div className="form-checkbox-row">
            <label className="checkbox-container">
              <input 
                type="checkbox" 
                checked={formData.isPublic}
                onChange={e => setFormData({ ...formData, isPublic: e.target.checked })}
              />
              <span className="checkmark"></span>
              Công khai dự án này với cộng đồng
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Hủy bỏ</button>
            <button type="submit" className="btn-solid">🚀 Tạo dự án</button>
          </div>
        </form>
      </div>
    </div>
  );
}
