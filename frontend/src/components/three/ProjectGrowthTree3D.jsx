import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Float } from '@react-three/drei';
import * as THREE from 'three';

const STATUS_COLORS = {
  Completed: '#22D3EE',
  'In Progress': '#6366F1',
  Blocked: '#F43F5E',
  Pending: '#63637F',
};

function MilestoneNode({ milestone, index, total, onSelect }) {
  const [hovered, setHovered] = useState(false);
  
  // Calculate helical spiral position for milestone nodes along a central trunk
  const position = useMemo(() => {
    const angle = (index / Math.max(total, 1)) * Math.PI * 2 * 1.5;
    const height = (index - total / 2) * 0.8;
    const radius = 1.8;
    return [Math.cos(angle) * radius, height, Math.sin(angle) * radius];
  }, [index, total]);

  const color = STATUS_COLORS[milestone.status] || '#6366F1';

  return (
    <group position={position}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
        <mesh
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={() => onSelect && onSelect(milestone)}
        >
          <sphereGeometry args={[hovered ? 0.28 : 0.22, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered ? 1.0 : 0.6}
            roughness={0.2}
          />
        </mesh>
      </Float>

      {/* Embedded HTML Label on Hover */}
      {hovered && (
        <Html distanceFactor={8} position={[0, 0.4, 0]} center>
          <div style={{
            background: 'rgba(10, 10, 18, 0.85)',
            border: `1px solid ${color}`,
            color: '#F4F3FB',
            padding: '0.5rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          }}>
            <strong>{milestone.title}</strong>
            <div style={{ fontSize: '0.68rem', color: color, marginTop: '2px' }}>
              ● {milestone.status}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Trunk({ count }) {
  const height = Math.max(count * 0.8, 3);
  return (
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.08, 0.12, height, 16]} />
      <meshStandardMaterial color="#1F2937" roughness={0.8} />
    </mesh>
  );
}

export default function ProjectGrowthTree3D({ milestones = [] }) {
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !milestones.length) {
    return (
      <div style={{
        padding: '1.5rem',
        background: 'var(--color-ink-900)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border-default)',
      }}>
        <h4 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Milestone Progress ({milestones.length})</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {milestones.map((m, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0.75rem',
              background: 'var(--color-ink-800)',
              borderRadius: 'var(--radius-md)',
            }}>
              <span>{m.title}</span>
              <span style={{ color: STATUS_COLORS[m.status] || 'var(--color-text-mid)', fontSize: '0.8rem', fontWeight: 600 }}>
                {m.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '360px', position: 'relative', background: 'var(--color-ink-900)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 1, 5], fov: 45 }} dpr={Math.min(window.devicePixelRatio, 2)}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#22D3EE" />
        
        <Trunk count={milestones.length} />
        
        {milestones.map((m, i) => (
          <MilestoneNode
            key={m.id || i}
            milestone={m}
            index={i}
            total={milestones.length}
            onSelect={setSelectedMilestone}
          />
        ))}

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
