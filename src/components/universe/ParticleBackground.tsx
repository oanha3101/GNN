// ParticleBackground — High-Fidelity Cosmic Starfield
// Restored to the "Beautiful" version before optimization
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Stars({ count = 5000 }: { count?: number }) {
  const mesh = useRef<THREE.Points>(null!);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Wide spread
      pos[i * 3] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 150;

      const t = Math.random();
      if (t < 0.3) {
        col[i * 3] = 0.6; col[i * 3 + 1] = 0.4; col[i * 3 + 2] = 1.0; // Deep purple
      } else if (t < 0.5) {
        col[i * 3] = 0.2; col[i * 3 + 1] = 0.8; col[i * 3 + 2] = 1.0; // Cyber cyan
      } else if (t < 0.7) {
        col[i * 3] = 1.0; col[i * 3 + 1] = 0.2; col[i * 3 + 2] = 0.8; // Neon pink
      } else {
        col[i * 3] = 1.0; col[i * 3 + 1] = 1.0; col[i * 3 + 2] = 1.0; // Bright white
      }
    }
    return [pos, col];
  }, [count]);

  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.x += delta * 0.005;
      mesh.current.rotation.y += delta * 0.007;
      
      // Dynamic pulsing for "living" stars
      const s = 1 + Math.sin(state.clock.elapsedTime * 0.4) * 0.02;
      mesh.current.scale.set(s, s, s);
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function NebulaCloud({ color, position, size, speed }: { color: string, position: [number, number, number], size: number, speed: number }) {
  const mesh = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.z = state.clock.elapsedTime * speed;
      const mat = mesh.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + Math.sin(state.clock.elapsedTime * speed * 10) * 0.03;
    }
  });

  return (
    <mesh ref={mesh} position={position}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.1}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function NebulaSystem() {
  return (
    <group>
      <NebulaCloud color="#7B5EEA" position={[0, 0, -30]} size={120} speed={0.01} />
      <NebulaCloud color="#22D3EE" position={[20, 10, -25]} size={100} speed={-0.015} />
      <NebulaCloud color="#4C1D95" position={[-20, -10, -35]} size={140} speed={0.008} />
    </group>
  );
}

interface ParticleBackgroundProps {
  warp?: boolean;
}

export default function ParticleBackground({ warp = false }: ParticleBackgroundProps) {
  return (
    <div className="particle-background-container">
      <Canvas
        camera={{ position: [0, 0, 30], fov: 65 }}
        dpr={[1, 2]}
        gl={{ 
          antialias: true, 
          powerPreference: 'high-performance',
          alpha: true 
        }}
      >
        <ambientLight intensity={0.2} />
        <Stars count={warp ? 8000 : 5000} />
        <NebulaSystem />
        {warp && <WarpEffect />}
      </Canvas>
    </div>
  );
}

function WarpEffect() {
  const mesh = useRef<THREE.Points>(null!);
  const count = 2000;

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 20;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = Math.sin(angle) * radius;
      pos[i * 3 + 2] = -Math.random() * 100;
      spd[i] = 1 + Math.random() * 3;
    }
    return [pos, spd];
  }, []);

  useFrame((state) => {
    if (mesh.current) {
      const posArr = mesh.current.geometry.attributes.position.array as Float32Array;
      const time = state.clock.elapsedTime;
      
      for (let i = 0; i < count; i++) {
        // Speed up over time
        const currentSpeed = speeds[i] * 2;
        posArr[i * 3 + 2] += currentSpeed;
        
        // Loop back
        if (posArr[i * 3 + 2] > 50) {
          posArr[i * 3 + 2] = -100;
        }
      }
      mesh.current.geometry.attributes.position.needsUpdate = true;
      mesh.current.rotation.z = time * 0.1;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#22D3EE"
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
