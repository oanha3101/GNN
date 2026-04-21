import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import GraphCanvas3D from '../universe/GraphCanvas3D';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import './TrainingView.css';

export default function TrainingView() {
  const {
    trainingJob,
    graphData,
    selectedNode,
    setSelectedNode,
    pauseTraining,
    resumeTraining,
    stopTraining,
    selectedModel,
    trainingSpeed,
    setTrainingSpeed,
    taskFilter,
  } = useAppStore();
  const navigate = useNavigate();

  if (!trainingJob) return null;

  const progress = trainingJob.currentEpoch / trainingJob.totalEpochs;
  const isRunning = trainingJob.status === 'running';
  const isPaused = trainingJob.status === 'paused';
  const isCompleted = trainingJob.status === 'completed';
  const lastMetric = trainingJob.metrics[trainingJob.metrics.length - 1];

  // Prepare chart data (sample every Nth point for performance)
  const step = Math.max(1, Math.floor(trainingJob.metrics.length / 100));
  const chartData = trainingJob.metrics.filter((_, i) => i % step === 0 || i === trainingJob.metrics.length - 1).map(m => ({
    epoch: m.epoch,
    loss: parseFloat(m.loss.toFixed(4)),
    accuracy: parseFloat((m.accuracy * 100).toFixed(1)),
    valLoss: parseFloat(m.valLoss.toFixed(4)),
    valAccuracy: parseFloat((m.valAccuracy * 100).toFixed(1)),
    gradientNorm: parseFloat(m.gradientNorm.toFixed(4)),
  }));

  // Layer info based on model type
  const layers = selectedModel ? [
    { name: 'INPUT LAYER', size: 128, desc: `${128} features` },
    ...Array.from({ length: (selectedModel.hyperparameters.find(h => h.key === 'num_layers')?.value as number || 3) }, (_, i) => ({
      name: `${selectedModel.name} LAYER ${i + 1}`,
      size: Math.max(16, 128 >> (i + 1)),
      desc: `${Math.max(16, 128 >> (i + 1))} hidden`,
    })),
    { name: 'OUTPUT LAYER', size: 4, desc: 'softmax → class probs' },
  ] : [];

  return (
    <div className="training-view">
      {/* Header bar */}
      <div className="tv-header glass-panel">
        <div className="tv-header-left">
          <span className="tv-epoch-badge">⏱ EPOCH {trainingJob.currentEpoch}/{trainingJob.totalEpochs}</span>
          <div className="tv-speed-control">
            {[1, 2, 4].map(s => (
              <button 
                key={s} 
                className={`speed-btn ${trainingSpeed === s ? 'active' : ''}`}
                onClick={() => setTrainingSpeed(s)}
              >
                x{s}
              </button>
            ))}
          </div>
          <span className="tv-metric-inline">
            LOSS <span className="tv-val loss">{lastMetric?.loss.toFixed(4) || '—'}</span> ▼
          </span>
          <span className="tv-metric-inline">
            ACC <span className="tv-val acc">{lastMetric ? (lastMetric.accuracy * 100).toFixed(1) + '%' : '—'}</span> ▲
          </span>
        </div>
        <div className="tv-header-right">
          {isRunning && (
            <button className="neon-btn neon-btn--sm neon-btn--outline" onClick={pauseTraining}>
              <span>⏸ Pause</span>
            </button>
          )}
          {isPaused && (
            <button className="neon-btn neon-btn--sm neon-btn--success" onClick={resumeTraining}>
              <span>▶ Resume</span>
            </button>
          )}
          {(isRunning || isPaused) && (
            <button className="neon-btn neon-btn--sm neon-btn--danger" onClick={stopTraining}>
              <span>⏹ Stop</span>
            </button>
          )}
          {isCompleted && (
            <button className="neon-btn neon-btn--sm" onClick={() => navigate('/app/results')}>
              <span>📊 Xem Kết Quả</span>
            </button>
          )}
          <button className="neon-btn neon-btn--sm neon-btn--outline" onClick={() => navigate('/app/dashboard')}>
            <span>← Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="tv-content">
        {/* Left: Live 3D Graph */}
        <div className="tv-graph-section glass-panel">
          <div className="tv-section-label">LIVE GRAPH 3D</div>
          {graphData && (
            <GraphCanvas3D
              graphData={graphData}
              onNodeClick={setSelectedNode}
              selectedNodeId={selectedNode?.id}
              trainingProgress={progress}
              modelType={selectedModel?.type}
              taskType={taskFilter}
            />
          )}
          {/* Shockwave overlay */}
          {isRunning && trainingJob.currentEpoch % 10 === 0 && trainingJob.currentEpoch > 0 && (
            <div className="shockwave-overlay">
              <div className="shockwave-ring" />
            </div>
          )}
        </div>

        {/* Right: Layer Architecture */}
        <div className="tv-architecture glass-panel">
          <div className="tv-section-label">LAYER ARCHITECTURE</div>
          <div className="layer-diagram">
            {layers.map((layer, i) => (
              <div key={i} className="layer-item">
                <div className="layer-bar-wrapper">
                  <div
                    className="layer-bar"
                    style={{
                      width: `${(layer.size / 128) * 100}%`,
                      opacity: 0.4 + progress * 0.6,
                    }}
                  />
                </div>
                <div className="layer-info">
                  <span className="layer-name">{layer.name}</span>
                  <span className="layer-desc">{layer.desc}</span>
                </div>
                {i < layers.length - 1 && (
                  <div className="layer-connector">
                    <span className="connector-arrow">↓</span>
                    <span className="connector-label">
                      {i === 0 ? 'message passing' : i === layers.length - 2 ? 'readout' : 'activation'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Charts */}
      <div className="tv-charts glass-panel">
        <div className="tv-charts-grid">
          {/* Loss chart */}
          <div className="tv-chart-container">
            <div className="tv-chart-title">Loss</div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gradLoss" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7B2FFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7B2FFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(123,47,255,0.1)" />
                <XAxis dataKey="epoch" tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <YAxis tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#110022', border: '1px solid rgba(123,47,255,0.3)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#F3E5F5' }}
                />
                <Area type="monotone" dataKey="loss" stroke="#7B2FFF" fill="url(#gradLoss)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="valLoss" stroke="#BF5FFF" fill="none" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Accuracy chart */}
          <div className="tv-chart-container">
            <div className="tv-chart-title">Accuracy (%)</div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gradAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#69FF47" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#69FF47" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(123,47,255,0.1)" />
                <XAxis dataKey="epoch" tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <YAxis tick={{ fill: '#9E9E9E', fontSize: 10 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#110022', border: '1px solid rgba(123,47,255,0.3)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#F3E5F5' }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#69FF47" fill="url(#gradAcc)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="valAccuracy" stroke="#00E5FF" fill="none" strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Gradient Norm chart */}
          <div className="tv-chart-container">
            <div className="tv-chart-title">Gradient Norm</div>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(123,47,255,0.1)" />
                <XAxis dataKey="epoch" tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <YAxis tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#110022', border: '1px solid rgba(123,47,255,0.3)', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#F3E5F5' }}
                />
                <Line type="monotone" dataKey="gradientNorm" stroke="#FFD600" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
