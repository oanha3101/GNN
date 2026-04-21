// GNN Vision — Type Definitions (Refined for 6 Tasks & 3 Models)

// Add a dummy export to ensure this file provides a runtime value for ESM/Vite
export const TYPE_DEFINITION_VERSION = '1.0.0';

export interface TrainingResult {
  jobId: string;
  finalMetrics: {
    accuracy?: number;
    f1Score?: number;
    precision?: number;
    recall?: number;
    auc?: number;
    loss: number;
    mae?: number; // For Regression tasks
    rmse?: number; // For Regression tasks
  };
  confusionMatrix?: number[][];
  embeddings: { x: number; y: number; label: number; id: string }[];
  predictions: { nodeId: string; predicted: number | string; actual: number | string; probability?: number }[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

export interface GraphNode {
  id: string;
  label?: string;
  features: number[];
  x: number;
  y: number;
  z: number;
  targetX?: number;
  targetY?: number;
  targetZ?: number;
  community?: number;
  degree?: number;
  predictedClass?: number | string;
  predictedValue?: number; // For Node Regression
  probability?: number;
  color?: string;
  type?: string;
  isNew?: boolean; // For Inductive (GraphSAGE)
  confidence?: number; // Confidence level (GCN)
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight: number;
  type?: string;
  predicted?: boolean; // For Link Prediction (Phantom Edges)
  score?: number; // Prediction probability/score
  attention?: number; // Attention weights (GAT)
  isSampled?: boolean; // For Sampling visualization (GraphSAGE)
  value?: number; // For Link Regression (e.g. travel time, rating)
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  predictedEdges?: GraphEdge[];
  metadata?: {
    numNodes: number;
    numEdges: number;
    avgDegree: number;
    numCommunities: number;
    graphType: string;
  };
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  numNodes: number;
  numEdges: number;
  graphType: 'social' | 'fraud' | 'bio' | 'recommendation' | 'traffic' | 'custom' | 'citation';
  features: string[];
  icon: string;
  numClasses?: number;
}

export type ModelType = 'gcn' | 'gat' | 'graphsage' | 'gin' | 'mpnn' | 'han';

export type TaskType = 
  | 'node_classification' 
  | 'link_prediction' 
  | 'graph_classification' 
  | 'node_regression' 
  | 'link_regression' 
  | 'community_detection';

export interface ModelConfig {
  type: ModelType;
  name: string;
  description: string;
  taskType: TaskType;
  hyperparameters: HyperParameter[];
  icon: string;
}

export interface HyperParameter {
  key: string;
  label: string;
  type: 'number' | 'select' | 'slider';
  value: number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
}

export interface TrainingMetrics {
  epoch: number;
  loss: number;
  accuracy?: number;
  valLoss: number;
  valAccuracy?: number;
  mae?: number; // For Regression
  gradientNorm: number;
  learningRate: number;
}

export interface TrainingJob {
  id: string;
  projectId?: string;
  modelType: ModelType;
  taskType: TaskType;
  datasetId: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'stopped';
  currentEpoch: number;
  totalEpochs: number;
  metrics: TrainingMetrics[];
  startTime?: number;
  endTime?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  owner: string;
  datasetId: string;
  createdAt: number;
  updatedAt: number;
  stars: number;
  isPublic: boolean;
  tags: string[];
  runs: TrainingJob[];
  bestAccuracy?: number;
  bestResult?: TrainingResult;
}

export interface CommunityPost {
  id: string;
  projectId: string;
  projectName: string;
  author: string;
  authorAvatar?: string;
  title: string;
  content: string;
  accuracy: number;
  stars: number;
  downloads: number;
  createdAt: number;
  tags: string[];
}

export type AppView = 'login' | 'dashboard' | 'explore' | 'model' | 'training' | 'results' | 'community' | 'profile' | 'project_detail';
