// RightPanel — Node Inspector & Real-time Training Log
import { useAppStore } from '../../store/useAppStore';
import { useEffect, useRef, useState } from 'react';
import './RightPanel.css';

export default function RightPanel() {
  const { selectedNode, graphData, trainingJob, selectedModel, taskFilter } = useAppStore();
  const logEndRef = useRef<HTMLDivElement>(null);
  const [logs, setLogs] = useState<{ id: string; type: 'info' | 'warn' | 'success' | 'epoch'; message: string; time: string }[]>([]);

  // Generate logs based on training progress and model/task
  useEffect(() => {
    if (!trainingJob) {
      setLogs([]);
      return;
    }

    if (trainingJob.status === 'running') {
      const epoch = trainingJob.currentEpoch;
      const metrics = trainingJob.metrics[trainingJob.metrics.length - 1];
      const time = new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });

      // Epoch Log
      if (epoch > 0) {
        const newLog = {
          id: `epoch-${epoch}`,
          type: 'epoch' as const,
          message: `Epoch ${epoch}: Loss=${metrics?.loss.toFixed(4)} ${metrics?.accuracy ? `Acc=${(metrics.accuracy * 100).toFixed(1)}%` : `MAE=${metrics?.mae?.toFixed(4)}`}`,
          time
        };
        
        setLogs(prev => {
          if (prev.find(l => l.id === newLog.id)) return prev;
          
          // Strategic logs based on model behaviors
          const additionalLogs = [];
          
          // GCN Oversmoothing Log
          if (selectedModel?.type === 'gcn' && epoch === 100) {
            additionalLogs.push({ id: `warn-${epoch}`, type: 'warn' as const, message: '⚠ Cảnh báo: Hiện tượng Oversmoothing bắt đầu xuất hiện. Các node đang mất dần tính phân tách.', time });
          }

          // GAT Attention Log
          if (selectedModel?.type === 'gat' && epoch === 20) {
            additionalLogs.push({ id: `info-${epoch}`, type: 'info' as const, message: 'ℹ GAT đang học trọng số Attention. Các cạnh quan trọng đang được tô đậm.', time });
          }

          // GraphSAGE Sampling Log
          if (selectedModel?.type === 'graphsage' && epoch === 5) {
            additionalLogs.push({ id: `info-${epoch}`, type: 'info' as const, message: `ℹ GraphSAGE đang lấy mẫu hàng xóm (Sample Size: ${selectedModel.hyperparameters.find(h => h.key === 'sample_size')?.value || 10}).`, time });
          }

          // Task specific logs
          if (taskFilter === 'link_prediction' && epoch === 10) {
            additionalLogs.push({ id: `success-${epoch}`, type: 'success' as const, message: '✔ Triadic Closure: Đã bắt đầu dự đoán các liên kết tiềm năng.', time });
          }

          if (taskFilter === 'graph_classification' && epoch === 50) {
            additionalLogs.push({ id: `info-${epoch}`, type: 'info' as const, message: 'ℹ Global Pooling: Đang tổng hợp đặc trưng của toàn bộ đồ thị.', time });
          }

          const updated = [...prev, newLog, ...additionalLogs];
          return updated.slice(-50); // Keep last 50 logs
        });
      }
    }
  }, [trainingJob?.currentEpoch, trainingJob?.status, selectedModel, taskFilter]);

  // Auto-scroll to bottom
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="right-panel">
      {/* Training Log Section */}
      <div className="panel-section-r log-section">
        <h3 className="section-title-r">🛰️ Training Log</h3>
        <div className="log-console">
          {logs.length > 0 ? (
            logs.map((log) => (
              <div key={log.id} className={`log-entry log-${log.type}`}>
                <span className="log-time">[{log.time}]</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))
          ) : (
            <div className="log-empty">
              <span className="log-idle-icon">📡</span>
              <p>Đang chờ tín hiệu huấn luyện...</p>
            </div>
          )}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Node Inspector */}
      <div className="panel-section-r">
        <h3 className="section-title-r">📋 Node Inspector</h3>
        {selectedNode ? (
          <div className="node-inspector animate-fade-in">
            <div className="inspector-header">
              <div className="inspector-node-dot" style={{ background: selectedNode.color || '#7B2FFF' }} />
              <span className="inspector-id">{selectedNode.id}</span>
              {selectedNode.isNew && <span className="new-node-badge">NEW</span>}
            </div>
            <div className="inspector-details">
              <div className="detail-row">
                <span className="detail-label">Nhãn dự đoán</span>
                <span className="detail-value">{selectedNode.community !== undefined ? `Cluster ${selectedNode.community}` : '—'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Độ tin cậy</span>
                <span className="detail-value mono">{(selectedNode.confidence || 0.8).toFixed(2)}</span>
              </div>
              {selectedNode.predictedValue !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Giá trị Regression</span>
                  <span className="detail-value text-accent">{selectedNode.predictedValue.toFixed(4)}</span>
                </div>
              )}
              <div className="detail-row">
                <span className="detail-label">Bậc (Degree)</span>
                <span className="detail-value">{selectedNode.degree || 0}</span>
              </div>
            </div>

            <div className="feature-section">
              <span className="detail-label">Feature Vector (Đặc trưng)</span>
              <div className="feature-bars">
                {selectedNode.features.slice(0, 6).map((v, i) => (
                  <div key={i} className="feature-bar-row">
                    <span className="feature-idx">f{i}</span>
                    <div className="feature-bar-track">
                      <div className="feature-bar-fill" style={{ width: `${v * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="inspector-hint">Click một node để xem chi tiết</p>
        )}
      </div>

      {/* Graph Summary */}
      {graphData && (
        <div className="panel-section-r summary-section">
          <h3 className="section-title-r">📊 Tổng quan Đồ thị</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="sum-label">Nodes</span>
              <span className="sum-val">{graphData.nodes.length}</span>
            </div>
            <div className="summary-item">
              <span className="sum-label">Edges</span>
              <span className="sum-val">{graphData.edges.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
