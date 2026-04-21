// BottomPanel — Training Console & Metrics
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import './BottomPanel.css';

export default function BottomPanel() {
  const { trainingJob, selectedModel, selectedDataset, taskFilter } = useAppStore();
  const navigate = useNavigate();

  const isRegression = taskFilter.includes('regression');

  if (!trainingJob) {
    return (
      <div className="bottom-panel-empty">
        <div className="bottom-info">
          <span className="bottom-status-icon">🌌</span>
          <span className="bottom-status-text">
            {selectedModel && (selectedDataset || true)
              ? `🚀 Đã sẵn sàng: ${selectedModel.name} × ${taskFilter.replace(/_/g, ' ')}`
              : '🛸 Hãy chọn Task và Model để bắt đầu'}
          </span>
        </div>
        <div className="bottom-quick-stats">
          <div className="quick-stat">
            <span className="qs-label">Loại Bài Toán</span>
            <span className="qs-value">{taskFilter.replace(/_/g, ' ').toUpperCase()}</span>
          </div>
          <div className="quick-stat">
            <span className="qs-label">Mô hình</span>
            <span className="qs-value">{selectedModel?.name || '—'}</span>
          </div>
          <div className="quick-stat">
            <span className="qs-label">Trạng thái</span>
            <span className="qs-value qs-idle">Idle</span>
          </div>
        </div>
      </div>
    );
  }

  const progress = (trainingJob.currentEpoch / trainingJob.totalEpochs) * 100;
  const lastMetric = trainingJob.metrics[trainingJob.metrics.length - 1];
  const isRunning = trainingJob.status === 'running';
  const isCompleted = trainingJob.status === 'completed';

  return (
    <div className="bottom-panel-training">
      {/* Progress bar */}
      <div className="training-progress-bar">
        <div className="progress-header">
          <span className="progress-label">
            <span className={`pulse-dot ${isRunning ? 'pulse-dot--active' : isCompleted ? 'pulse-dot--warning' : 'pulse-dot--danger'}`} />
            {trainingJob.status.toUpperCase()}
          </span>
          <span className="progress-epoch">
            Epoch {trainingJob.currentEpoch}/{trainingJob.totalEpochs}
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          >
            {isRunning && <div className="progress-shimmer" />}
          </div>
        </div>
      </div>

      {/* Live metrics */}
      <div className="training-metrics-row">
        <div className="metric-card">
          <span className="metric-label">Loss (Mất mát)</span>
          <span className={`metric-value ${lastMetric && lastMetric.loss < 0.2 ? 'good' : ''}`}>
            {lastMetric ? lastMetric.loss.toFixed(4) : '—'}
          </span>
          <span className="metric-trend">▼</span>
        </div>

        {isRegression ? (
          <div className="metric-card">
            <span className="metric-label">MAE (Sai số)</span>
            <span className={`metric-value ${lastMetric && (lastMetric.mae || 0) < 0.1 ? 'good' : ''}`}>
              {lastMetric?.mae ? lastMetric.mae.toFixed(4) : '—'}
            </span>
            <span className="metric-trend">▼</span>
          </div>
        ) : (
          <div className="metric-card">
            <span className="metric-label">Accuracy (Độ chính xác)</span>
            <span className={`metric-value ${lastMetric && (lastMetric.accuracy || 0) > 0.85 ? 'good' : ''}`}>
              {lastMetric?.accuracy ? (lastMetric.accuracy * 100).toFixed(1) + '%' : '—'}
            </span>
            <span className="metric-trend">▲</span>
          </div>
        )}

        <div className="metric-card">
          <span className="metric-label">Val Loss</span>
          <span className="metric-value">
            {lastMetric ? lastMetric.valLoss.toFixed(4) : '—'}
          </span>
        </div>

        {!isRegression && (
          <div className="metric-card">
            <span className="metric-label">Val Acc</span>
            <span className="metric-value">
              {lastMetric?.valAccuracy ? (lastMetric.valAccuracy * 100).toFixed(1) + '%' : '—'}
            </span>
          </div>
        )}

        <div className="metric-card">
          <span className="metric-label">Grad Norm</span>
          <span className="metric-value mono-sm">
            {lastMetric ? lastMetric.gradientNorm.toFixed(4) : '—'}
          </span>
        </div>
        
        <div className="metric-card">
          <span className="metric-label">Learning Rate</span>
          <span className="metric-value mono-sm">
            {lastMetric ? lastMetric.learningRate.toExponential(2) : '—'}
          </span>
        </div>
      </div>

      {/* Mini chart area */}
      <div className="mini-chart-area">
        {trainingJob.metrics.length > 1 && (
          <svg className="mini-loss-chart" viewBox="0 0 300 60" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#7B2FFF"
              strokeWidth="2"
              points={trainingJob.metrics.map((m, i) => {
                const x = (i / Math.max(trainingJob.metrics.length - 1, 1)) * 300;
                const y = 60 - Math.min(m.loss, 1) * 55;
                return `${x},${y}`;
              }).join(' ')}
            />
            {!isRegression && (
              <polyline
                fill="none"
                stroke="#69FF47"
                strokeWidth="2"
                points={trainingJob.metrics.map((m, i) => {
                  const x = (i / Math.max(trainingJob.metrics.length - 1, 1)) * 300;
                  const y = 60 - (m.accuracy || 0) * 55;
                  return `${x},${y}`;
                }).join(' ')}
              />
            )}
            {isRegression && (
              <polyline
                fill="none"
                stroke="#FFD600"
                strokeWidth="2"
                points={trainingJob.metrics.map((m, i) => {
                  const x = (i / Math.max(trainingJob.metrics.length - 1, 1)) * 300;
                  const y = 60 - Math.min((m.mae || 0) / 2, 1) * 55;
                  return `${x},${y}`;
                }).join(' ')}
              />
            )}
          </svg>
        )}
        <div className="chart-legend">
          <span className="legend-item"><span className="legend-dot" style={{ background: '#7B2FFF' }} /> Loss</span>
          {isRegression ? (
            <span className="legend-item"><span className="legend-dot" style={{ background: '#FFD600' }} /> MAE</span>
          ) : (
            <span className="legend-item"><span className="legend-dot" style={{ background: '#69FF47' }} /> Accuracy</span>
          )}
        </div>
      </div>

      {isCompleted && (
        <button className="btn-solid results-go-btn" onClick={() => navigate('/app/results')}>
          📊 XEM KẾT QUẢ CHI TIẾT
        </button>
      )}
    </div>
  );
}
