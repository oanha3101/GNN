// LeftPanel — Task Selection, Dataset, Model, Hyperparameters
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import ProjectForm from '../forms/ProjectForm';
import type { TaskType } from '../../types';
import './LeftPanel.css';

type Tab = 'task' | 'project' | 'model' | 'config';

const TASK_OPTIONS: { type: TaskType; label: string; icon: string; desc: string }[] = [
  { type: 'node_classification', label: 'Node Classification', icon: '🏷️', desc: 'Dự đoán nhãn (Bot, topic).' },
  { type: 'link_prediction', label: 'Link Prediction', icon: '🔗', desc: 'Dự đoán liên kết mới (Gợi ý).' },
  { type: 'node_regression', label: 'Node Regression', icon: '📈', desc: 'Dự đoán giá trị nút.' },
  { type: 'link_regression', label: 'Link Regression', icon: '📊', desc: 'Dự đoán giá trị cạnh.' },
  { type: 'community_detection', label: 'Community Detection', icon: '🕸️', desc: 'Phát hiện cộng đồng.' },
  { type: 'graph_classification', label: 'Graph Classification', icon: '🌌', desc: 'Phân loại đồ thị.' },
];

export default function LeftPanel() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('task');
  const [showProjectForm, setShowProjectForm] = useState(false);
  const {
    datasets, selectedDataset, selectDataset,
    models, selectedModel, selectModel,
    updateHyperparameter,
    startTraining, trainingJob,
    taskFilter, setTaskFilter,
    projects, selectedProject, selectProject,
  } = useAppStore();

  const filteredModels = models.filter(m => m.taskType === taskFilter);

  return (
    <div className="left-panel">
      {showProjectForm && <ProjectForm onClose={() => setShowProjectForm(false)} />}
      
      {/* Tab switcher */}
      <div className="panel-tabs">
        <button className={`panel-tab ${tab === 'task' ? 'active' : ''}`} onClick={() => setTab('task')}>
          🎯 Task
        </button>
        <button className={`panel-tab ${tab === 'project' ? 'active' : ''}`} onClick={() => setTab('project')}>
          📁 Data
        </button>
        <button className={`panel-tab ${tab === 'model' ? 'active' : ''}`} onClick={() => setTab('model')}>
          🧠 Model
        </button>
        <button className={`panel-tab ${tab === 'config' ? 'active' : ''}`} onClick={() => setTab('config')}>
          ⚙️ Run
        </button>
      </div>

      {/* Task Selection Tab */}
      {tab === 'task' && (
        <div className="panel-section animate-fade-in">
          <h3 className="section-title">Nhiệm vụ huấn luyện</h3>
          <div className="task-grid">
            {TASK_OPTIONS.map((t) => (
              <div 
                key={t.type} 
                className={`task-card ${taskFilter === t.type ? 'selected' : ''}`}
                onClick={() => {
                  setTaskFilter(t.type);
                  setTab('project'); 
                }}
              >
                <span className="task-icon">{t.icon}</span>
                <span className="task-label">{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unified Project & Dataset tab */}
      {tab === 'project' && (
        <div className="panel-section animate-fade-in">
          <div className="section-header-row">
            <h3 className="section-title">Môi trường dữ liệu</h3>
            <button className="add-project-btn" onClick={() => setShowProjectForm(true)} title="Tạo dự án mới">
              <span>+ New</span>
            </button>
          </div>
          
          <div className="unified-data-selector">
            <h4 className="mini-label">DỰ ÁN CỦA BẠN</h4>
            {projects.map(p => (
              <div 
                key={p.id} 
                className={`data-item-card ${selectedProject?.id === p.id ? 'selected' : ''}`}
                onClick={() => {
                  selectProject(p.id);
                  navigate(`/app/project/${p.id}`);
                }}
              >
                <div className="dic-icon">📂</div>
                <div className="dic-info">
                  <span className="dic-name">{p.name}</span>
                  <span className="dic-sub">{p.datasetId.replace('ds_', '')}</span>
                </div>
              </div>
            ))}

            <h4 className="mini-label" style={{ marginTop: 20 }}>DATASETS MẪU</h4>
            {datasets.map(ds => (
              <div
                key={ds.id}
                className={`data-item-card ${selectedDataset?.id === ds.id && !selectedProject ? 'selected' : ''}`}
                onClick={() => {
                  selectProject(null);
                  selectDataset(ds);
                  navigate('/app/explorer'); // Direct to view graph
                }}
              >
                <div className="dic-icon">{ds.icon}</div>
                <div className="dic-info">
                  <span className="dic-name">{ds.name}</span>
                  <span className="dic-sub">{ds.numNodes} nodes</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Model tab */}
      {tab === 'model' && (
        <div className="panel-section animate-fade-in">
          <h3 className="section-title">Chọn thuật toán GNN</h3>
          <div className="model-list">
            {filteredModels.length > 0 ? (
              filteredModels.map(model => (
                <div
                  key={model.type}
                  className={`model-card ${selectedModel?.type === model.type ? 'selected' : ''}`}
                  onClick={() => selectModel(model)}
                >
                  <span className="model-icon">{model.icon}</span>
                  <div className="model-info">
                    <span className="model-name">{model.name}</span>
                    <div className="model-tags">
                      {model.type === 'gcn' && <span className="m-tag m-tag-blue">Mean</span>}
                      {model.type === 'gat' && <span className="m-tag m-tag-purple">Attn</span>}
                      {model.type === 'graphsage' && <span className="m-tag m-tag-green">Sample</span>}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="config-hint">Vui lòng chọn Task trước.</p>
            )}
          </div>
        </div>
      )}

      {/* Config tab */}
      {tab === 'config' && (
        <div className="panel-section animate-fade-in">
          <h3 className="section-title">Cấu hình & Chạy</h3>
          {selectedModel ? (
            <>
              <div className="config-summary-box">
                <div className="cs-row"><span>Task:</span> <span>{taskFilter.replace(/_/g, ' ')}</span></div>
                <div className="cs-row"><span>Model:</span> <span>{selectedModel.name}</span></div>
                <div className="cs-row"><span>Data:</span> <span>{selectedProject?.name || selectedDataset?.name || 'Chưa chọn'}</span></div>
              </div>

              <div className="hyperparams">
                {selectedModel.hyperparameters.map(hp => (
                  <div key={hp.key} className="hyperparam-item">
                    <label className="hp-label">{hp.label}</label>
                    <div className="hp-slider-group">
                      <input
                        type="range"
                        className="cosmic-slider"
                        min={hp.min}
                        max={hp.max}
                        step={hp.step}
                        value={hp.value as number}
                        onChange={(e) => updateHyperparameter(hp.key, parseFloat(e.target.value))}
                      />
                      <span className="hp-value">{hp.value}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="btn-solid start-training-btn"
                onClick={() => {
                  startTraining();
                  navigate('/app/explorer'); // Show graph while training
                }}
                disabled={(!selectedDataset && !selectedProject) || trainingJob?.status === 'running'}
              >
                {trainingJob?.status === 'running' ? '⏳ ĐANG TRAIN...' : '🚀 CHẠY NGAY'}
              </button>
            </>
          ) : (
            <p className="config-hint">Chọn Model trước khi chạy.</p>
          )}
        </div>
      )}
    </div>
  );
}
