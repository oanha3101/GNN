import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './ProjectDetail.css';

export default function ProjectDetail() {
  const navigate = useNavigate();
  const { selectedProject, startTraining, trainingJob, setProjectPrivacy, setBestRun, selectDataset, datasets } = useAppStore();

  if (!selectedProject) {
    return (
      <div className="project-detail-empty glass-panel">
        <span style={{ fontSize: 48 }}>📁</span>
        <h3>Hãy chọn một dự án để xem chi tiết</h3>
        <p>Sử dụng bảng điều khiển bên trái để quản lý dữ liệu.</p>
      </div>
    );
  }

  const projectDataset = datasets.find(d => d.id === selectedProject.datasetId);

  const handleNewRun = () => {
    // Navigate to explorer and maybe trigger tab change or just let user configure
    navigate('/app/explorer');
  };

  return (
    <div className="project-detail animate-fade-in">
      <header className="project-header">
        <div className="ph-main">
          <div className="ph-title-row">
            <h1>{selectedProject.name}</h1>
            <button 
              className={`ph-badge-btn ${selectedProject.isPublic ? 'public' : 'private'}`}
              onClick={() => setProjectPrivacy(selectedProject.id, !selectedProject.isPublic)}
            >
              {selectedProject.isPublic ? '🌐 Công khai' : '🔒 Riêng tư'}
            </button>
          </div>
          <p className="ph-desc">{selectedProject.description}</p>
        </div>
        <div className="ph-actions">
          <button className="btn-solid" onClick={handleNewRun}>
            🚀 Huấn luyện mới
          </button>
          <button className="btn-ghost">⚙ Cài đặt</button>
        </div>
      </header>

      <div className="project-info-grid">
        <div className="pi-card glass-panel">
          <h4 className="pi-title">Dữ liệu nguồn</h4>
          {projectDataset ? (
            <div className="pi-dataset">
              <span className="pi-ds-icon">{projectDataset.icon}</span>
              <div>
                <div className="pi-ds-name">{projectDataset.name}</div>
                <div className="pi-ds-stats">{projectDataset.numNodes} nodes · {projectDataset.numEdges} edges</div>
              </div>
            </div>
          ) : (
            <p>Dataset không xác định</p>
          )}
        </div>
        
        <div className="pi-card glass-panel">
          <h4 className="pi-title">Hiệu suất tốt nhất</h4>
          <div className="pi-metric">
            <span className="pi-m-val">{(selectedProject.bestAccuracy ? selectedProject.bestAccuracy * 100 : 0).toFixed(2)}%</span>
            <span className="pi-m-label">Accuracy</span>
          </div>
        </div>
      </div>

      <section className="runs-history">
        <h2>Lịch sử các lượt chạy (Runs)</h2>
        <div className="runs-table glass-panel">
          <div className="table-header">
            <span>STT</span>
            <span>Mô hình</span>
            <span>Accuracy</span>
            <span>Trạng thái</span>
            <span className="col-actions">Thao tác</span>
          </div>
          <div className="table-body">
            {selectedProject.runs.map((run, i) => (
              <div key={run.id} className="table-row">
                <span className="r-id">#{selectedProject.runs.length - i}</span>
                <span className="r-model">{run.modelType.toUpperCase()}</span>
                <span className="r-acc">
                  {(run.metrics[run.metrics.length - 1]?.accuracy ? run.metrics[run.metrics.length - 1].accuracy * 100 : 0).toFixed(1)}%
                </span>
                <span className={`r-status ${run.status}`}>{run.status}</span>
                <div className="r-actions">
                  <button className="btn-action-sm outline" onClick={() => setBestRun(selectedProject.id, run.id)}>Đặt làm tốt nhất</button>
                </div>
              </div>
            ))}
            {selectedProject.runs.length === 0 && (
              <div className="empty-table">
                <p>Chưa có lượt training nào. Hãy nhấn "Huấn luyện mới" để bắt đầu.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
