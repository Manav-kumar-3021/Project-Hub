import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function BranchingNodes() {
  const groupRef = useRef();

  // Create node data for a growing project visual metaphor
  const nodes = useMemo(() => {
    const points = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = 2.2 + Math.sin(i * 0.5) * 0.6;
      points.push({
        position: [
          radius * Math.cos(theta) * Math.sin(phi),
          radius * Math.sin(theta) * Math.sin(phi),
          radius * Math.cos(phi),
        ],
        size: 0.12 + Math.random() * 0.1,
        color: [
          '#8B5CF6', // Idea
          '#8B5CF6', // Planning
          '#8B5CF6', // Building
          '#D946EF', // Design
          '#D946EF', // Deployment
        ][i % 5],
      });
    }
    return points;
  }, []);

  // Animate gentle rotation
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.3) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Core Sphere */}
      <mesh>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#22D3EE"
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.8}
          wireframe
        />
      </mesh>

      {/* Outer Nodes */}
      {nodes.map((node, i) => (
        <Float key={i} speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh position={node.position}>
            <sphereGeometry args={[node.size, 16, 16]} />
            <meshStandardMaterial
              color={node.color}
              emissive={node.color}
              emissiveIntensity={0.8}
              roughness={0.1}
            />
          </mesh>
        </Float>
      ))}

      {/* Connecting lines between center and nodes */}
      {nodes.map((node, i) => {
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(...node.position),
        ]);
        return (
          <line key={`line-${i}`}>
            <primitive object={lineGeometry} attach="geometry" />
            <lineBasicMaterial attach="material" color={node.color} transparent opacity={0.3} />
          </line>
        );
      })}
    </group>
  );
}

export default function ProjectGrowthScene() {
  // Check reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at center, rgba(139, 92, 246, 0.18), transparent 70%)',
      }}>
        <div style={{
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          border: '2px dashed var(--color-violet)',
          animation: 'spin 20s linear infinite',
        }} />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        dpr={Math.min(window.devicePixelRatio, 2)}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#22D3EE" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#22D3EE" />
        
        <BranchingNodes />
        <Sparkles count={40} scale={6} size={2} speed={0.4} color="#22D3EE" />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
