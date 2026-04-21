import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import ParticleBackground from '../universe/ParticleBackground';
import GraphCanvas3D from '../universe/GraphCanvas3D';
import Topbar from '../layout/Topbar';
import LeftPanel from '../panels/LeftPanel';
import RightPanel from '../panels/RightPanel';
import BottomPanel from '../panels/BottomPanel';
import TrainingView from './TrainingView';
import ResultsView from './ResultsView';
import UserDashboard from '../user/UserDashboard';
import DatasetManager from '../user/DatasetManager';
import CommunityExplorer from './CommunityExplorer';
import ProfilePage from './ProfilePage';
import ProjectDetail from './ProjectDetail';
import './Dashboard.css';

/**
 * Dashboard — Main User Workspace Layout
 * Based on GNN_VISION_SYSTEM_DESIGN.md Section 6
 */
export default function Dashboard() {
  const {
    currentView,
    graphData,
    selectedNode,
    setSelectedNode,
    loadGraph,
    trainingJob,
    selectedModel,
    taskFilter,
    isWarping,
  } = useAppStore();
  const location = useLocation();
  const isExplorer = location.pathname.includes('/explorer');

  useEffect(() => {
    if (!graphData) loadGraph();
  }, [graphData, loadGraph]);

  const trainingProgress = trainingJob
    ? trainingJob.currentEpoch / trainingJob.totalEpochs
    : 0;

  return (
    <div className="dashboard">
      {!isExplorer && <ParticleBackground warp={isWarping} />}
      <Topbar />

      <div className="dashboard-content">
        <Routes>
          {/* Default User Dashboard */}
          <Route path="/" element={<Navigate to="explorer" />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="datasets" element={<DatasetManager />} />
          <Route path="community" element={<CommunityExplorer />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="project/:id" element={<ProjectDetail />} />
          
          {/* Training and Results Views */}
          <Route path="training" element={<TrainingView />} />
          <Route path="results" element={<ResultsView />} />
          
          {/* Explorer View (The original 3D view) */}
          <Route path="explorer" element={
            <div className="explorer-view">
              <div className="panel-left glass-panel animate-slide-in-left">
                <LeftPanel />
              </div>
              <div className="viewport-center">
                {graphData ? (
                  <GraphCanvas3D
                    graphData={graphData}
                    onNodeClick={setSelectedNode}
                    selectedNodeId={selectedNode?.id}
                    trainingProgress={trainingProgress}
                    modelType={selectedModel?.type}
                    taskType={taskFilter}
                  />
                ) : (
                  <div className="viewport-placeholder">
                    <div className="placeholder-text animate-float">
                      <span style={{ fontSize: 48 }}>🌌</span>
                      <p>Chọn dataset để bắt đầu khám phá vũ trụ đồ thị</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="panel-right glass-panel animate-slide-in-right">
                <RightPanel />
              </div>
            </div>
          } />
        </Routes>
      </div>

      {/* Bottom Panel — only in Explorer view */}
      {isExplorer && (
        <div className="panel-bottom glass-panel animate-slide-in-up">
          <BottomPanel />
        </div>
      )}
    </div>
  );
}
