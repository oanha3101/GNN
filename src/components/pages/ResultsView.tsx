import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';
import './ResultsView.css';

const COLORS = ['#7B2FFF', '#00E5FF', '#E040FB', '#69FF47', '#FFD600'];

export default function ResultsView() {
  const { trainingResult, trainingJob, selectedModel, projects, saveTrainingToProject, createProject } = useAppStore();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(trainingJob?.projectId || '');

  if (!trainingResult) {
    return (
      <div className="results-empty">
        <p>Chưa có kết quả.</p>
        <button className="neon-btn neon-btn--sm" onClick={() => navigate('/app/dashboard')}><span>← Dashboard</span></button>
      </div>
    );
  }

  const { finalMetrics, confusionMatrix, embeddings, predictions } = trainingResult;
  const correctCount = predictions.filter(p => p.predicted === p.actual).length;

  return (
    <div className="results-view">
      <div className="rv-header glass-panel animate-fade-in">
        <div className="rv-header-left">
          <h2 className="rv-title text-gradient">📊 Kết Quả Training</h2>
          <span className="rv-subtitle">{selectedModel?.name} · {trainingJob?.currentEpoch} epochs</span>
        </div>
        <div className="rv-header-right">
          {!isSaved ? (
            <div className="save-actions">
              <select 
                className="cosmic-input cosmic-select-sm"
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
              >
                <option value="">-- Chọn dự án --</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <button 
                className="neon-btn neon-btn--sm"
                disabled={!selectedProjectId}
                onClick={() => {
                  if (selectedProjectId && trainingResult) {
                    saveTrainingToProject(selectedProjectId, trainingResult);
                    setIsSaved(true);
                  }
                }}
              >
                <span>💾 Lưu vào Dự án</span>
              </button>
            </div>
          ) : (
            <span className="save-status">✅ Đã lưu vào dự án</span>
          )}
          <button className="neon-btn neon-btn--sm neon-btn--outline" onClick={() => navigate('/app/dashboard')}><span>← Dashboard</span></button>
        </div>
      </div>

      <div className="rv-content">
        <div className="rv-metrics-grid animate-slide-in-up">
          {[
            { label: 'Accuracy', value: (finalMetrics.accuracy * 100).toFixed(1) + '%', icon: '🎯', color: '#69FF47' },
            { label: 'F1 Score', value: finalMetrics.f1Score.toFixed(3), icon: '⚡', color: '#00E5FF' },
            { label: 'Precision', value: finalMetrics.precision.toFixed(3), icon: '🔬', color: '#BF5FFF' },
            { label: 'Recall', value: finalMetrics.recall.toFixed(3), icon: '📡', color: '#E040FB' },
            { label: 'AUC', value: finalMetrics.auc.toFixed(3), icon: '📈', color: '#FFD600' },
            { label: 'Loss', value: finalMetrics.loss.toFixed(4), icon: '📉', color: '#7B2FFF' },
          ].map((m) => (
            <div key={m.label} className="rv-metric-card glass-panel">
              <span className="rv-mc-icon">{m.icon}</span>
              <span className="rv-mc-value" style={{ color: m.color }}>{m.value}</span>
              <span className="rv-mc-label">{m.label}</span>
            </div>
          ))}
        </div>

        <div className="rv-charts-row">
          <div className="rv-chart-card glass-panel animate-slide-in-left">
            <h3 className="rv-chart-title">Confusion Matrix</h3>
            <div className="confusion-matrix-grid">
              <div className="cm-corner">Act\Pred</div>
              {confusionMatrix[0].map((_, j) => <div key={j} className="cm-header">C{j}</div>)}
              {confusionMatrix.map((row, i) => (
                <div key={`row-${i}`} className="cm-row" style={{ display: 'contents' }}>
                  <div className="cm-row-label">C{i}</div>
                  {row.map((val, j) => (
                    <div key={`${i}-${j}`} className={`cm-cell ${i === j ? 'cm-diagonal' : ''}`}
                      style={{ background: i === j ? `rgba(105,255,71,${Math.min(val/60,1)*0.4})` : `rgba(255,23,68,${Math.min(val/20,1)*0.3})` }}>
                      {val}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="cm-summary">✅ {correctCount}/{predictions.length} correct</div>
          </div>

          <div className="rv-chart-card glass-panel animate-slide-in-right">
            <h3 className="rv-chart-title">Embedding (t-SNE)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(123,47,255,0.1)" />
                <XAxis type="number" dataKey="x" tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <YAxis type="number" dataKey="y" tick={{ fill: '#9E9E9E', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: '#110022', border: '1px solid rgba(123,47,255,0.3)', borderRadius: 8 }} />
                <Scatter data={embeddings} fill="#7B2FFF">
                  {embeddings.map((entry, idx) => <Cell key={idx} fill={COLORS[entry.label % COLORS.length]} opacity={0.7} />)}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rv-predictions glass-panel animate-slide-in-up">
          <h3 className="rv-chart-title">Predictions</h3>
          <div className="pred-table-wrapper">
            <table className="pred-table">
              <thead><tr><th>Node</th><th>Actual</th><th>Predicted</th><th>Prob</th><th></th></tr></thead>
              <tbody>
                {predictions.slice(0, 15).map(p => (
                  <tr key={p.nodeId} className={p.predicted !== p.actual ? 'wrong-pred' : ''}>
                    <td className="mono">{p.nodeId}</td>
                    <td><span className="class-badge" style={{ background: COLORS[p.actual] }}>C{p.actual}</span></td>
                    <td><span className="class-badge" style={{ background: COLORS[p.predicted] }}>C{p.predicted}</span></td>
                    <td className="mono">{(p.probability*100).toFixed(1)}%</td>
                    <td>{p.predicted === p.actual ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
