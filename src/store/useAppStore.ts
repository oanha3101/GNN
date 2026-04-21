// GNN Vision — Global State Management (Zustand)
import { create } from 'zustand';
// SỬA LỖI: Luôn sử dụng 'import type' cho các types từ module index.ts
import type * as Types from '../types';
import { generateMockGraph, MOCK_DATASETS, MOCK_MODELS, simulateTrainingStep, generateMockResult, MOCK_PROJECTS, MOCK_COMMUNITY_POSTS } from '../data/mockData';

// Đảm bảo module được nạp runtime nếu cần bằng cách import một constant thực sự
import { TYPE_DEFINITION_VERSION } from '../types';

console.log(`GNN Vision Types System: ${TYPE_DEFINITION_VERSION}`);

interface AppState {
  // Navigation
  currentView: Types.AppView;
  setView: (view: Types.AppView) => void;

  // Auth
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  username: string;

  // Graph
  graphData: Types.GraphData | null;
  selectedNode: Types.GraphNode | null;
  setSelectedNode: (node: Types.GraphNode | null) => void;
  loadGraph: (datasetId?: string) => void;

  // Dataset
  datasets: Types.Dataset[];
  selectedDataset: Types.Dataset | null;
  selectDataset: (ds: Types.Dataset) => void;

  // Model
  models: Types.ModelConfig[];
  selectedModel: Types.ModelConfig | null;
  selectModel: (model: Types.ModelConfig) => void;
  updateHyperparameter: (key: string, value: number | string) => void;

  // Training
  trainingJob: Types.TrainingJob | null;
  startTraining: () => void;
  pauseTraining: () => void;
  resumeTraining: () => void;
  stopTraining: () => void;
  trainingInterval: ReturnType<typeof setInterval> | null;

  // Results
  trainingResult: Types.TrainingResult | null;

  // Task Filtering
  taskFilter: Types.TaskType;
  setTaskFilter: (filter: Types.TaskType) => void;

  // Projects
  projects: Types.Project[];
  selectedProject: Types.Project | null;
  selectProject: (id: string | null) => void;
  createProject: (name: string, description: string, datasetId: string) => void;
  deleteProject: (id: string) => void;
  saveTrainingToProject: (projectId: string, result: Types.TrainingResult) => void;
  setProjectPrivacy: (id: string, isPublic: boolean) => void;
  setBestRun: (projectId: string, runId: string) => void;

  // Community
  communityPosts: Types.CommunityPost[];
  starredProjectIds: string[];
  starProject: (postId: string) => void;
  publishToCommunity: (projectId: string, title: string, content: string) => void;

  // Training Speed
  trainingSpeed: number;
  setTrainingSpeed: (speed: number) => void;

  // Warp animation
  isWarping: boolean;
  setWarping: (warping: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Navigation
  currentView: 'login',
  setView: (view) => set({ currentView: view }),
  
  // Warp animation
  isWarping: false,
  setWarping: (warping) => set({ isWarping: warping }),

  // Auth
  isAuthenticated: false,
  username: '',
  login: (username, password) => {
    if (username && password) {
      set({ isAuthenticated: true, username, isWarping: true });
      setTimeout(() => {
        set({ currentView: 'dashboard', isWarping: false });
      }, 1800);
      return true;
    }
    return false;
  },
  logout: () => set({ isAuthenticated: false, currentView: 'login', username: '' }),

  // Graph
  graphData: null,
  selectedNode: null,
  setSelectedNode: (node) => set({ selectedNode: node }),
  loadGraph: (datasetId) => {
    const ds = datasetId ? get().datasets.find(d => d.id === datasetId) : get().datasets[0];
    const nodes = ds ? Math.min(ds.numNodes, 120) : 100;
    const edges = ds ? Math.min(ds.numEdges, 250) : 180;
    const task = get().taskFilter;
    const model = get().selectedModel?.type || 'gcn';
    set({ 
      selectedDataset: ds || null,
      graphData: generateMockGraph(nodes, edges, 4, task, model) 
    });
  },

  // Dataset
  datasets: MOCK_DATASETS,
  selectedDataset: null,
  selectDataset: (ds) => {
    set({ selectedDataset: ds });
    get().loadGraph(ds.id);
  },

  // Model
  models: MOCK_MODELS,
  selectedModel: null,
  selectModel: (model) => {
    set({ selectedModel: { ...model }, taskFilter: model.taskType });
    get().loadGraph(get().selectedDataset?.id);
  },
  updateHyperparameter: (key, value) => {
    const model = get().selectedModel;
    if (!model) return;
    const hps = model.hyperparameters.map(hp => hp.key === key ? { ...hp, value } : hp);
    set({ selectedModel: { ...model, hyperparameters: hps } });
  },

  // Projects
  projects: MOCK_PROJECTS,
  selectedProject: null,
  selectProject: (id) => {
    const project = get().projects.find(p => p.id === id) || null;
    set({ selectedProject: project });
    if (project) {
      get().loadGraph(project.datasetId);
    }
  },
  createProject: (name, description, datasetId) => {
    const newProject: Types.Project = {
      id: `proj_${Date.now()}`,
      name,
      description,
      owner: get().username || 'User',
      datasetId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      stars: 0,
      isPublic: false,
      tags: [],
      runs: [],
    };
    set({ projects: [newProject, ...get().projects] });
  },
  deleteProject: (id) => {
    set({ projects: get().projects.filter(p => p.id !== id) });
  },

  saveTrainingToProject: (projectId, result) => {
    const { projects } = get();
    const updatedProjects = projects.map(p => {
      if (p.id === projectId) {
        const currentAcc = result.finalMetrics.accuracy || 0;
        const bestAcc = p.bestAccuracy || 0;
        return {
          ...p,
          bestAccuracy: Math.max(bestAcc, currentAcc),
          bestResult: currentAcc > bestAcc ? result : p.bestResult,
          updatedAt: Date.now()
        };
      }
      return p;
    });
    set({ projects: updatedProjects });
  },
  setProjectPrivacy: (id, isPublic) => {
    const updated = get().projects.map(p => p.id === id ? { ...p, isPublic } : p);
    set({ projects: updated });
  },
  setBestRun: (projectId, runId) => {
    const { projects } = get();
    const updated = projects.map(p => {
      if (p.id === projectId) {
        const run = p.runs.find(r => r.id === runId);
        if (!run) return p;
        const lastMetric = run.metrics[run.metrics.length - 1];
        return {
          ...p,
          bestAccuracy: lastMetric.accuracy || 0,
          bestResult: undefined 
        };
      }
      return p;
    });
    set({ projects: updated });
  },

  // Community
  communityPosts: MOCK_COMMUNITY_POSTS,
  starredProjectIds: [],
  starProject: (postId) => {
    const { starredProjectIds } = get();
    if (starredProjectIds.includes(postId)) {
      set({ starredProjectIds: starredProjectIds.filter(id => id !== postId) });
    } else {
      set({ starredProjectIds: [...starredProjectIds, postId] });
    }
  },
  publishToCommunity: (projectId, title, content) => {
    const project = get().projects.find(p => p.id === projectId);
    if (!project) return;

    const newPost: Types.CommunityPost = {
      id: `post_${Date.now()}`,
      projectId: project.id,
      projectName: project.name,
      author: get().username || 'User',
      title,
      content,
      accuracy: project.bestAccuracy || 0.85,
      stars: 0,
      downloads: 0,
      createdAt: Date.now(),
      tags: project.tags,
    };
    set({ communityPosts: [newPost, ...get().communityPosts] });
  },

  // Training
  trainingJob: null,
  trainingInterval: null,
  trainingResult: null,

  startTraining: () => {
    const { selectedModel, selectedDataset, selectedProject, taskFilter } = get();
    if (!selectedModel || (!selectedDataset && !selectedProject)) return;

    const datasetId = selectedProject ? selectedProject.datasetId : selectedDataset?.id;
    if (!datasetId) return;

    const epochsParam = selectedModel.hyperparameters.find(h => h.key === 'epochs');
    const totalEpochs = (epochsParam?.value as number) || 200;

    const job: Types.TrainingJob = {
      id: `job_${Date.now()}`,
      projectId: selectedProject?.id,
      modelType: selectedModel.type,
      taskType: taskFilter,
      datasetId: datasetId,
      status: 'running',
      currentEpoch: 0,
      totalEpochs,
      metrics: [],
      startTime: Date.now(),
    };

    set({ trainingJob: job, trainingResult: null, currentView: 'training' });

    const runSimulation = () => {
      const state = get();
      const currentJob = state.trainingJob;
      if (!currentJob || currentJob.status !== 'running') return;

      const nextEpoch = currentJob.currentEpoch + 1;
      const metrics = simulateTrainingStep(
        nextEpoch, 
        currentJob.totalEpochs, 
        state.selectedModel?.type || 'gcn', 
        state.taskFilter
      );
      const newMetrics = [...currentJob.metrics, metrics];

      if (nextEpoch >= currentJob.totalEpochs) {
        if (state.trainingInterval) clearInterval(state.trainingInterval);
        const result = generateMockResult(
          currentJob.id, 
          state.selectedModel?.type || 'gcn', 
          state.taskFilter
        );
        
        const completedJob: Types.TrainingJob = { 
          ...currentJob, 
          currentEpoch: nextEpoch, 
          metrics: newMetrics, 
          status: 'completed', 
          endTime: Date.now() 
        };

        if (completedJob.projectId) {
          const updatedProjects = state.projects.map(p => {
            if (p.id === completedJob.projectId) {
              const runs = [...p.runs, completedJob];
              const currentAcc = result.finalMetrics.accuracy || 0;
              const bestAcc = Math.max(p.bestAccuracy || 0, currentAcc);
              return { 
                ...p, 
                runs, 
                bestAccuracy: bestAcc,
                updatedAt: Date.now() 
              };
            }
            return p;
          });
          set({ projects: updatedProjects });
        }

        set({
          trainingJob: completedJob,
          trainingResult: result,
          trainingInterval: null,
        });
      } else {
        set({
          trainingJob: { ...currentJob, currentEpoch: nextEpoch, metrics: newMetrics },
        });
      }
    };

    const interval = setInterval(runSimulation, 100 / get().trainingSpeed);
    set({ trainingInterval: interval });
  },

  pauseTraining: () => {
    const { trainingJob, trainingInterval } = get();
    if (trainingJob && trainingInterval) {
      clearInterval(trainingInterval);
      set({
        trainingJob: { ...trainingJob, status: 'paused' },
        trainingInterval: null,
      });
    }
  },

  resumeTraining: () => {
    const state = get();
    const { trainingJob } = state;
    if (!trainingJob || trainingJob.status !== 'paused') return;

    set({ trainingJob: { ...trainingJob, status: 'running' } });

    const runSimulation = () => {
      const currentState = get();
      const currentJob = currentState.trainingJob;
      if (!currentJob || currentJob.status !== 'running') return;

      const nextEpoch = currentJob.currentEpoch + 1;
      const metrics = simulateTrainingStep(
        nextEpoch, 
        currentJob.totalEpochs, 
        currentState.selectedModel?.type || 'gcn', 
        currentState.taskFilter
      );
      const newMetrics = [...currentJob.metrics, metrics];

      if (nextEpoch >= currentJob.totalEpochs) {
        if (currentState.trainingInterval) clearInterval(currentState.trainingInterval);
        const result = generateMockResult(
          currentJob.id, 
          currentState.selectedModel?.type || 'gcn', 
          currentState.taskFilter
        );
        set({
          trainingJob: { ...currentJob, currentEpoch: nextEpoch, metrics: newMetrics, status: 'completed', endTime: Date.now() },
          trainingResult: result,
          trainingInterval: null,
        });
      } else {
        set({
          trainingJob: { ...currentJob, currentEpoch: nextEpoch, metrics: newMetrics },
        });
      }
    };

    const interval = setInterval(runSimulation, 100 / state.trainingSpeed);
    set({ trainingInterval: interval });
  },

  stopTraining: () => {
    const { trainingJob, trainingInterval } = get();
    if (trainingInterval) clearInterval(trainingInterval);
    if (trainingJob) {
      set({
        trainingJob: { ...trainingJob, status: 'stopped', endTime: Date.now() },
        trainingInterval: null,
      });
    }
  },

  // Training Speed
  trainingSpeed: 1,
  setTrainingSpeed: (speed) => {
    const state = get();
    set({ trainingSpeed: speed });
    if (state.trainingInterval) {
      clearInterval(state.trainingInterval);
      state.resumeTraining();
    }
  },

  // Task Filtering
  taskFilter: 'node_classification',
  setTaskFilter: (filter) => {
    set({ taskFilter: filter });
    get().loadGraph(get().selectedDataset?.id);
  },
}));
