import type { GraphNode, GraphEdge, GraphData, Dataset, ModelConfig, TrainingMetrics, TrainingResult, Project, CommunityPost, TaskType, ModelType } from '../types';

const COMMUNITY_COLORS = [
  '#7B2FFF', '#00E5FF', '#E040FB', '#69FF47', '#FFD600',
  '#FF1744', '#BF5FFF', '#00BFA5', '#FF6D00', '#2979FF'
];

export function generateMockGraph(
  numNodes = 100, 
  numEdges = 180, 
  numCommunities = 4, 
  taskType: TaskType = 'node_classification',
  modelType: string = 'gcn'
): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // --- LOGIC SINH NÚT (NODES) THEO BÀI TOÁN ---
  for (let i = 0; i < numNodes; i++) {
    const community = i % numCommunities;
    let x = (Math.random() - 0.5) * 25;
    let y = (Math.random() - 0.5) * 25;
    let z = (Math.random() - 0.5) * 10;
    
    let targetX = (Math.random() - 0.5) * 20;
    let targetY = (Math.random() - 0.5) * 20;
    let targetZ = (Math.random() - 0.5) * 10;
    let color = '#666666'; 

    if (taskType === 'node_classification') {
      const angle = (community / numCommunities) * Math.PI * 2;
      targetX = Math.cos(angle) * 10 + (Math.random() - 0.5) * 5;
      targetY = Math.sin(angle) * 10 + (Math.random() - 0.5) * 5;
      targetZ = (Math.random() - 0.5) * 4;
      color = COMMUNITY_COLORS[community % COMMUNITY_COLORS.length];
    } 
    else if (taskType === 'community_detection') {
      const angle = (community / numCommunities) * Math.PI * 2;
      targetX = Math.cos(angle) * 12 + (Math.random() - 0.5) * 6;
      targetY = Math.sin(angle) * 12 + (Math.random() - 0.5) * 6;
      color = '#444444'; 
    }
    else if (taskType.includes('regression')) {
      // Grid layout for regression tasks to show heatmaps clearly
      const rows = Math.ceil(Math.sqrt(numNodes));
      targetX = ((i % rows) - rows/2) * 3;
      targetY = (Math.floor(i / rows) - rows/2) * 3;
      targetZ = 0;
      color = '#333333'; 
    }
    else if (taskType === 'graph_classification') {
      const graphId = i % 5; 
      const angle = (graphId / 5) * Math.PI * 2;
      const centerX = Math.cos(angle) * 15;
      const centerY = Math.sin(angle) * 15;
      targetX = centerX + (Math.random() - 0.5) * 4;
      targetY = centerY + (Math.random() - 0.5) * 4;
      color = COMMUNITY_COLORS[graphId % COMMUNITY_COLORS.length];
    }
    else if (taskType === 'link_prediction') {
      const isHub = i < numCommunities;
      if (isHub) {
        targetX = Math.cos((i/numCommunities) * Math.PI * 2) * 5;
        targetY = Math.sin((i/numCommunities) * Math.PI * 2) * 5;
        color = '#FFD600';
      } else {
        const hubIdx = i % numCommunities;
        const angle = Math.random() * Math.PI * 2;
        const dist = 5 + Math.random() * 10;
        // Referencing previously created hubs
        const centerX = Math.cos((hubIdx/numCommunities) * Math.PI * 2) * 5;
        const centerY = Math.sin((hubIdx/numCommunities) * Math.PI * 2) * 5;
        targetX = centerX + Math.cos(angle) * dist;
        targetY = centerY + Math.sin(angle) * dist;
        color = '#7B2FFF';
      }
    }

    nodes.push({
      id: `node_${i}`,
      label: taskType === 'link_prediction' && i < numCommunities ? 'HUB' : `Node ${i}`,
      features: Array.from({ length: 8 }, () => Math.random()),
      x, y, z,
      targetX, targetY, targetZ,
      community,
      degree: 0,
      color,
      isNew: modelType === 'graphsage' && i > numNodes * 0.9,
      confidence: Math.random(),
      predictedValue: taskType.includes('regression') ? Math.random() : undefined
    });
  }

  // --- LOGIC SINH CẠNH (EDGES) THEO BÀI TOÁN ---
  const edgeSet = new Set<string>();
  const addEdge = (s: number, t: number, w = 1) => {
    if (s === t) return;
    const key = `${Math.min(s, t)}-${Math.max(s, t)}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({
      id: `edge_${edges.length}`,
      source: nodes[s].id,
      target: nodes[t].id,
      weight: w,
      attention: Math.random(),
      value: taskType === 'link_regression' ? Math.random() : undefined
    });
    nodes[s].degree = (nodes[s].degree || 0) + 1;
    nodes[t].degree = (nodes[t].degree || 0) + 1;
  };

  if (taskType === 'node_classification' || taskType === 'community_detection') {
    // Sinh cạnh theo cụm (SBM model)
    for (let i = 0; i < numEdges; i++) {
      const comm = Math.floor(Math.random() * numCommunities);
      const cNodes = nodes.filter(n => n.community === comm);
      const s = nodes.indexOf(cNodes[Math.floor(Math.random() * cNodes.length)]);
      const t = nodes.indexOf(cNodes[Math.floor(Math.random() * cNodes.length)]);
      addEdge(s, t);
    }
  } else if (taskType === 'node_regression') {
    // Sinh cạnh dạng lưới
    const rows = Math.floor(Math.sqrt(numNodes));
    for (let i = 0; i < numNodes; i++) {
      if (i % rows < rows - 1) addEdge(i, i + 1); // Cạnh ngang
      if (i + rows < numNodes) addEdge(i, i + rows); // Cạnh dọc
    }
  } else if (taskType === 'graph_classification') {
    // Sinh các clique nhỏ
    for (let g = 0; i < 5; g++) {
      const gNodes = nodes.filter(n => n.community === g);
      for (let j = 0; j < gNodes.length; j++) {
        for (let k = j + 1; k < Math.min(j + 3, gNodes.length); k++) {
          addEdge(nodes.indexOf(gNodes[j]), nodes.indexOf(gNodes[k]));
        }
      }
    }
  } else if (taskType === 'link_prediction') {
    // Sinh ít cạnh, để lại nhiều khoảng trống để dự đoán
    for (let i = numCommunities; i < numNodes; i++) {
      if (Math.random() < 0.3) addEdge(i % numCommunities, i);
    }
  }

  // --- DỰ ĐOÁN CẠNH (CHO LINK PREDICTION) ---
  const predictedEdges: GraphEdge[] = [];
  if (taskType === 'link_prediction') {
    for (let i = 0; i < 30; i++) {
      const s = Math.floor(Math.random() * numNodes);
      const t = Math.floor(Math.random() * numNodes);
      if (s !== t && !edgeSet.has(`${Math.min(s, t)}-${Math.max(s, t)}`)) {
        predictedEdges.push({
          id: `pred_${i}`,
          source: nodes[s].id,
          target: nodes[t].id,
          weight: 0.5,
          predicted: true,
          score: Math.random(),
          attention: Math.random()
        });
      }
    }
  }

  return { nodes, edges, predictedEdges, metadata: { numNodes, numEdges: edges.length, avgDegree: (edges.length * 2) / numNodes, numCommunities, graphType: 'dynamic' } };
}

// Giữ nguyên các phần khác nhưng đảm bảo MOCK_MODELS đầy đủ
const BASE_HYPERPARAMS = [
  { key: 'learning_rate', label: 'Learning Rate', type: 'slider', value: 0.001, min: 0.0001, max: 0.01, step: 0.0001 },
  { key: 'epochs', label: 'Epochs', type: 'number', value: 200, min: 10, max: 1000 },
];

const TASKS: TaskType[] = ['node_classification', 'link_prediction', 'node_regression', 'link_regression', 'community_detection', 'graph_classification'];

export const MOCK_MODELS: ModelConfig[] = TASKS.flatMap(task => [
  {
    type: 'gcn',
    name: `GCN`,
    description: 'Mean Aggregation — Thích hợp cho Phân loại nút.',
    taskType: task,
    icon: '🔵',
    hyperparameters: [...BASE_HYPERPARAMS, { key: 'num_layers', label: 'Layers', type: 'slider', value: 3, min: 1, max: 12, step: 1 }],
  },
  {
    type: 'gat',
    name: `GAT`,
    description: 'Attention — Thích hợp để tìm trọng số quan trọng.',
    taskType: task,
    icon: '🟣',
    hyperparameters: [...BASE_HYPERPARAMS, { key: 'heads', label: 'Attention Heads', type: 'slider', value: 8, min: 1, max: 16, step: 1 }],
  },
  {
    type: 'graphsage',
    name: `GraphSAGE`,
    description: 'Sampling — Thích hợp cho đồ thị lớn và dữ liệu mới.',
    taskType: task,
    icon: '🟢',
    hyperparameters: [...BASE_HYPERPARAMS, { key: 'sample_size', label: 'Sample Size', type: 'slider', value: 10, min: 2, max: 30, step: 1 }],
  },
]);

export function simulateTrainingStep(epoch: number, totalEpochs: number, modelType: string, taskType: TaskType): TrainingMetrics {
  const progress = epoch / totalEpochs;
  const isRegression = taskType.includes('regression');
  return {
    epoch,
    loss: Math.max(0.01, 1.5 * Math.exp(-4 * progress) + 0.05 + (Math.random() - 0.5) * 0.02),
    accuracy: isRegression ? undefined : Math.min(0.99, 0.4 + 0.55 * (1 - Math.exp(-5 * progress))),
    mae: isRegression ? Math.max(0.01, 0.8 * Math.exp(-3 * progress) + 0.02) : undefined,
    valLoss: Math.max(0.02, 1.6 * Math.exp(-3.5 * progress) + 0.1),
    valAccuracy: isRegression ? undefined : Math.min(0.98, 0.35 + 0.5 * (1 - Math.exp(-4 * progress))),
    gradientNorm: Math.exp(-2 * progress),
    learningRate: 0.001 * Math.pow(0.9, epoch / 25),
  };
}

export function generateMockResult(jobId: string, modelType: string, taskType: TaskType): TrainingResult {
  const isRegression = taskType.includes('regression');
  return {
    jobId,
    finalMetrics: {
      accuracy: isRegression ? undefined : 0.88 + Math.random() * 0.1,
      mae: isRegression ? 0.04 + Math.random() * 0.05 : undefined,
      loss: 0.08,
    },
    embeddings: Array.from({ length: 150 }, (_, i) => ({ id: `node_${i}`, x: (Math.random() - 0.5) * 10, y: (Math.random() - 0.5) * 10, label: Math.floor(Math.random() * 4) })),
    predictions: Array.from({ length: 20 }, (_, i) => ({ nodeId: `node_${i}`, predicted: isRegression ? Math.random() : Math.floor(Math.random() * 4), actual: isRegression ? Math.random() : Math.floor(Math.random() * 4) })),
  };
}

export const MOCK_DATASETS: Dataset[] = [
  { id: 'ds_citation', name: 'Cora Citation', description: 'Phân loại bài báo.', numNodes: 100, numEdges: 200, graphType: 'citation', features: ['text'], icon: '📄' },
  { id: 'ds_social', name: 'Karate Club', description: 'Phát hiện cộng đồng.', numNodes: 34, numEdges: 78, graphType: 'social', features: ['friendship'], icon: '🥋' },
  { id: 'ds_traffic', name: 'LA Traffic', description: 'Dự đoán vận tốc (Regression).', numNodes: 100, numEdges: 180, graphType: 'traffic', features: ['sensor'], icon: '🚗' },
];

export const MOCK_PROJECTS: Project[] = [
  { id: 'proj_demo', name: 'GNN Exploration', description: 'Khám phá 6 bài toán GNN.', owner: 'User', datasetId: 'ds_citation', createdAt: Date.now(), updatedAt: Date.now(), stars: 0, isPublic: true, tags: ['GNN', 'Research'], runs: [] }
];

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [];
