// GraphCanvas3D — Advanced Task-Specific Visualization
import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { GraphData, GraphNode, TaskType } from '../../types';
import { adaptGraphData } from '../../features/visualization/frameAdapters';

// --- TÍCH HỢP HỆ THỐNG SAO (STARS) VÀO TRONG ---
function CosmicBackground() {
  const count = 3000;
  const mesh = useRef<THREE.Points>(null!);
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 150;
      const t = Math.random();
      if (t < 0.5) { col[i * 3] = 0.5; col[i * 3 + 1] = 0.3; col[i * 3 + 2] = 1.0; } 
      else { col[i * 3] = 0.2; col[i * 3 + 1] = 0.8; col[i * 3 + 2] = 1.0; }
    }
    return [pos, col];
  }, []);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y += 0.001;
      const s = 1 + Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
      mesh.current.scale.set(s, s, s);
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} vertexColors transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

interface GraphCanvas3DProps {
  graphData: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  selectedNodeId?: string;
  trainingProgress?: number;
  modelType?: string;
  taskType: TaskType;
}

function GlowNode({ node, isSelected, onClick, trainingProgress, taskType }: any) {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  // Position calculation based on physical vs target (trained) coordinates
  useFrame((state) => {
    // Fallback timer if state.clock is causing issues in some builds
    const t = state.clock?.elapsedTime || Date.now() * 0.001;
    
    if (groupRef.current) {
      const initialPos = new THREE.Vector3(node.x || 0, node.y || 0, node.z || 0);
      const targetPos = new THREE.Vector3(node.targetX ?? node.x, node.targetY ?? node.y, node.targetZ ?? node.z);
      
      // Smoothly transition between initial and target positions
      // If training hasn't started, it stays at initialPos
      groupRef.current.position.lerpVectors(initialPos, targetPos, trainingProgress || 0);
      
      // Subtle cosmic floating animation
      groupRef.current.position.y += Math.sin(t * 0.8 + node.id.length) * 0.005;
    }

    if (meshRef.current) {
      const baseScale = 0.2 + (node.degree || 1) * 0.02;
      const s = isSelected ? baseScale * 2 : baseScale;
      meshRef.current.scale.setScalar(s * (1 + Math.sin(t * 2.5) * 0.05));
      
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      const color = new THREE.Color(node.color || '#7B2FFF');
      mat.color.copy(color);
      mat.emissive.copy(color);
      mat.emissiveIntensity = isSelected ? 4 : (hovered ? 3 : 0.6 + (trainingProgress || 0));
    }
  });

  return (
    <group ref={groupRef}>
      <mesh 
        ref={meshRef} 
        onClick={(e) => { e.stopPropagation(); onClick(node); }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial roughness={0} metalness={1} />
      </mesh>
      {(isSelected || hovered) && (
        <Text 
          position={[0, 0.8, 0]} 
          fontSize={0.25} 
          color="#F3E5F5"
          font="https://fonts.gstatic.com/s/orbitron/v25/y97pyXjzy99ryJK_zSlyfMufW5W9.woff"
        >
          {node.label || node.id}
        </Text>
      )}
    </group>
  );
}

function FlowEdge({ sourceNode, targetNode, edge, trainingProgress }: any) {
  const lineRef = useRef<any>(null!);
  const [dashOffset, setDashOffset] = useState(0);

  useFrame(() => {
    if (lineRef.current && sourceNode && targetNode) {
      const p1 = new THREE.Vector3(sourceNode.x, sourceNode.y, sourceNode.z).lerp(
        new THREE.Vector3(sourceNode.targetX ?? sourceNode.x, sourceNode.targetY ?? sourceNode.y, sourceNode.targetZ ?? sourceNode.z),
        trainingProgress || 0
      );
      const p2 = new THREE.Vector3(targetNode.x, targetNode.y, targetNode.z).lerp(
        new THREE.Vector3(targetNode.targetX ?? targetNode.x, targetNode.targetY ?? targetNode.y, targetNode.targetZ ?? targetNode.z),
        trainingProgress || 0
      );
      
      lineRef.current.geometry.setFromPoints([p1, p2]);
      
      if (edge.predicted) {
        // Hiệu ứng dòng chảy hạt cho Link Prediction
        setDashOffset(prev => prev - 0.05);
        lineRef.current.material.dashOffset = dashOffset;
        lineRef.current.material.opacity = (0.5 + Math.abs(Math.sin(Date.now() * 0.003)) * 0.5) * trainingProgress;
      } else {
        lineRef.current.material.opacity = 0.05 + (edge.attention || 0.05) * trainingProgress;
      }
    }
  });

  if (!sourceNode || !targetNode) return null;

  return (
    <Line
      ref={lineRef}
      points={[new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,0)]}
      color={edge.color || (edge.predicted ? '#00E5FF' : '#444444')}
      lineWidth={edge.weight || (edge.predicted ? 2.5 : 0.8)}
      transparent
      opacity={0.1}
      dashed={edge.predicted}
      dashScale={edge.predicted ? 4 : 0}
      dashSize={0.6}
    />
  );
}

export default function GraphCanvas3D({ 
  graphData, 
  onNodeClick, 
  selectedNodeId, 
  trainingProgress = 0, 
  taskType 
}: GraphCanvas3DProps) {
  
  // Transform data based on the GNN Task (Regression, Classification, etc.)
  const visualData = useMemo(() => adaptGraphData(graphData, taskType), [graphData, taskType]);

  const nodeMap = useMemo(() => {
    const map: Record<string, GraphNode> = {};
    if (visualData?.nodes) {
      visualData.nodes.forEach(n => { map[n.id] = n; });
    }
    return map;
  }, [visualData]);

  if (!visualData || !visualData.nodes) return null;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 30], fov: 50 }}>
        <color attach="background" args={['#0A0012']} />
        
        {/* NỀN VŨ TRỤ TRONG CÙNG CANVAS */}
        <CosmicBackground />
        
        <ambientLight intensity={0.4} />
        <pointLight position={[20, 20, 20]} intensity={1.5} color="#7B2FFF" />
        <pointLight position={[-20, -20, -20]} intensity={0.8} color="#00E5FF" />

        {/* Render Original Edges */}
        {visualData.edges.map(e => (
          <FlowEdge 
            key={`edge-${e.id}`} 
            edge={e} 
            sourceNode={nodeMap[e.source]} 
            targetNode={nodeMap[e.target]} 
            trainingProgress={trainingProgress} 
          />
        ))}

        {/* Render Predicted Edges (Link Prediction) */}
        {taskType === 'link_prediction' && visualData.predictedEdges?.map(e => (
          <FlowEdge 
            key={`pred-${e.id}`} 
            edge={e} 
            sourceNode={nodeMap[e.source]} 
            targetNode={nodeMap[e.target]} 
            trainingProgress={trainingProgress} 
          />
        ))}

        {/* Render Nodes */}
        {visualData.nodes.map(n => (
          <GlowNode 
            key={`node-${n.id}`} 
            node={n} 
            isSelected={selectedNodeId === n.id} 
            onClick={onNodeClick || (() => {})} 
            trainingProgress={trainingProgress} 
            taskType={taskType} 
          />
        ))}

        <OrbitControls 
          enableDamping 
          dampingFactor={0.05} 
          rotateSpeed={0.5} 
          zoomSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}

