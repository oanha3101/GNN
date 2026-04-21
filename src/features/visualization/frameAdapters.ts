import * as THREE from 'three';
import type { GraphData, TaskType } from '../../types';

/**
 * frameAdapters.ts — UMAP-style organic visualization.
 * Designed for High-End Academic Reports.
 */

const PROFESSIONAL_PALETTE = {
  CLASSIFICATION: ['#440154', '#482878', '#3b528b', '#21918c', '#5ec962', '#fde725'], // Viridis
  NEON_GLOW: ['#00E5FF', '#7B2FFF', '#FF00FF', '#00FF88', '#FFD600', '#FF1744'],
};

// Hàm tạo nhiễu hữu cơ (Organic Noise) để tránh layout "lưới"
const getOrganicPos = (baseX: number, baseY: number, baseZ: number, spread: number) => {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * spread;
  return {
    x: baseX + Math.cos(angle) * distance + (Math.random() - 0.5) * 2,
    y: baseY + Math.sin(angle) * distance + (Math.random() - 0.5) * 2,
    z: baseZ + (Math.random() - 0.5) * spread * 0.5
  };
};

export const adaptGraphData = (data: GraphData, taskType: TaskType): GraphData => {
  if (!data || !data.nodes) return data;

  const nodes = [...data.nodes];
  const edges = [...data.edges];
  const predictedEdges = data.predictedEdges ? [...data.predictedEdges] : [];

  switch (taskType) {
    case 'node_classification': {
      // UMAP-style clusters: Uốn lượn, không đối xứng
      const centers = [
        { x: 12, y: 8, z: 0 }, { x: -10, y: 12, z: 5 }, 
        { x: 8, y: -12, z: -5 }, { x: -12, y: -8, z: 2 }
      ];
      return {
        ...data,
        nodes: nodes.map(node => {
          const label = Number(node.predictedClass || node.community || 0);
          const center = centers[label % centers.length];
          const pos = getOrganicPos(center.x, center.y, center.z, 6);
          return {
            ...node,
            targetX: pos.x, targetY: pos.y, targetZ: pos.z,
            color: PROFESSIONAL_PALETTE.NEON_GLOW[label % 6]
          };
        })
      };
    }

    case 'node_regression': {
      // Dòng chảy (Flow) thay vì lưới. Node tạo thành một dải uốn lượn (Manifold)
      return {
        ...data,
        nodes: nodes.map((node, i) => {
          const val = node.predictedValue || 0;
          const t = (i / nodes.length) * Math.PI * 4;
          return {
            ...node,
            targetX: Math.cos(t) * 15 + (val * 10),
            targetY: Math.sin(t) * 15 + (val * 5),
            targetZ: val * 10,
            color: new THREE.Color().setHSL(0.6 - val * 0.6, 0.8, 0.5).getStyle(),
            degree: 0.5 + val * 4
          };
        })
      };
    }

    case 'link_prediction': {
      // Layout tập trung vào các Hubs, các node láng giềng mờ nhạt
      return {
        ...data,
        nodes: nodes.map(n => ({ 
          ...n, 
          color: n.label === 'HUB' ? '#FFD600' : '#444444',
          degree: n.label === 'HUB' ? 5 : 1
        })),
        edges: edges.map(e => ({ ...e, color: '#222222', weight: 0.5 })), // Làm mờ cạnh cũ
        predictedEdges: predictedEdges.map(e => ({
          ...e,
          predicted: true,
          color: '#00E5FF',
          weight: 3 // Làm nổi bật cạnh dự đoán
        }))
      };
    }

    case 'community_detection': {
      // Hiệu ứng "Thiên hà mật độ": Các tâm đặc, rìa thưa
      return {
        ...data,
        nodes: nodes.map(node => {
          const comm = node.community || 0;
          const angle = (comm / 4) * Math.PI * 2;
          const baseX = Math.cos(angle) * 18;
          const baseY = Math.sin(angle) * 18;
          // Mật độ cao ở tâm cụm
          const dist = Math.pow(Math.random(), 2) * 8; 
          const subAngle = Math.random() * Math.PI * 2;
          return {
            ...node,
            targetX: baseX + Math.cos(subAngle) * dist,
            targetY: baseY + Math.sin(subAngle) * dist,
            color: PROFESSIONAL_PALETTE.CLASSIFICATION[comm % 6]
          };
        })
      };
    }

    default:
      return data;
  }
};
