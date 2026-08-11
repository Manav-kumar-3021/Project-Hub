import { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';

/**
 * Low-poly floating shapes for hero / auth backgrounds. Mouse-parallax,
 * auto-pauses when the tab is hidden, and is skipped entirely on
 * mobile / prefers-reduced-motion / narrow viewports (see the guard in
 * the default export below — this inner component assumes it's safe
 * to render).
 */
const SHAPE_COLORS = ['#8B5CF6', '#6366F1', '#D946EF', '#22D3EE'];

function Blob({ position, scale, color, speed }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.x = state.clock.elapsedTime * speed * 0.2;
    ref.current.rotation.y = state.clock.elapsedTime * speed * 0.15;
  });
  return (
    <Float speed={speed} rotationIntensity={0.4} floatIntensity={1.2}>
      <mesh ref={ref} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 1]} />
        <MeshDistortMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.25} metalness={0.4} distort={0.35} speed={1.5} transparent opacity={0.55} />
      </mesh>
    </Float>
  );
}

function ParallaxRig({ children }) {
  const group = useRef();
  const target = useRef([0, 0]);

  useEffect(() => {
    const onMove = (e) => {
      target.current = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += (target.current[0] * 0.3 - group.current.rotation.y) * 0.03;
    group.current.rotation.x += (-target.current[1] * 0.2 - group.current.rotation.x) * 0.03;
  });

  return <group ref={group}>{children}</group>;
}

function Scene() {
  const blobs = useMemo(
    () => [
      { position: [-2.5, 1, -2], scale: 1.4, color: SHAPE_COLORS[0], speed: 1.1 },
      { position: [2.6, -0.8, -3], scale: 1.9, color: SHAPE_COLORS[1], speed: 0.8 },
      { position: [0.5, 2, -4], scale: 1.1, color: SHAPE_COLORS[2], speed: 1.4 },
      { position: [-1.8, -1.6, -2.5], scale: 0.9, color: SHAPE_COLORS[3], speed: 1.6 },
    ],
    []
  );

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#8B5CF6" />
      <pointLight position={[-5, -3, -5]} intensity={0.6} color="#22D3EE" />
      <ParallaxRig>
        {blobs.map((b, i) => (
          <Blob key={i} {...b} />
        ))}
      </ParallaxRig>
    </>
  );
}

export default function AmbientBackground({ className = '' }) {
  const [active, setActive] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 768;
    setAllowed(!reduced && !narrow);

    const onVis = () => setActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (!allowed) {
    return (
      <div
        className={className}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--color-violet) 18%, transparent), transparent 60%), radial-gradient(circle at 80% 80%, color-mix(in srgb, var(--color-cyan) 14%, transparent), transparent 55%)',
        }}
      />
    );
  }

  return (
    <div className={className} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Suspense fallback={null}>
        <Canvas frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 6], fov: 55 }} dpr={Math.min(window.devicePixelRatio, 1.75)} gl={{ antialias: true, alpha: true }}>
          <Scene />
        </Canvas>
      </Suspense>
    </div>
  );
}
