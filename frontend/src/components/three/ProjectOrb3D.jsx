import { Suspense, useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Float } from '@react-three/drei';
import ProgressRing from '@/components/common/ProgressRing';

/**
 * 3D reputation/skill orb for ProfilePage. Falls back to the flat
 * ProgressRing on mobile / reduced-motion — same value, cheaper render.
 */
function Orb({ value }) {
    const ref = useRef();
    useFrame((state) => {
        if (!ref.current) return;
        ref.current.rotation.y = state.clock.elapsedTime * 0.25;
    });
    const t = Math.max(0, Math.min(100, value)) / 100;
    const color = t > 0.66 ? '#D946EF' : t > 0.33 ? '#6366F1' : '#8B5CF6';

    return (
        <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
        <mesh ref={ref}>
            <icosahedronGeometry args={[1.3, 2]} />
            <MeshDistortMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.15} metalness={0.6} distort={0.25 + t * 0.2} speed={2} />
        </mesh>
        </Float>
    );
    }

    export default function ProgressOrb3D({ value = 0, size = 140, label }) {
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const narrow = window.innerWidth < 768;
        setAllowed(!reduced && !narrow);
    }, []);

    if (!allowed) {
        return <ProgressRing value={value} size={size} strokeWidth={Math.max(6, size * 0.06)} label={label} gradient="primary" />;
    }

    return (
        <div style={{ position: 'relative', width: size, height: size }}>
        <Suspense fallback={null}>
            <Canvas camera={{ position: [0, 0, 3.4], fov: 45 }} dpr={Math.min(window.devicePixelRatio, 1.75)} gl={{ antialias: true, alpha: true }}>
            <ambientLight intensity={0.7} />
            <pointLight position={[3, 3, 3]} intensity={1.2} color="#D946EF" />
            <pointLight position={[-3, -2, -2]} intensity={0.6} color="#22D3EE" />
            <Orb value={value} />
            </Canvas>
        </Suspense>
        <div
            style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            pointerEvents: 'none',
            fontFamily: 'var(--font-heading)',
            fontSize: size * 0.2,
            fontWeight: 800,
            color: '#fff',
            textShadow: '0 2px 12px rgba(0,0,0,0.6)',
            }}
        >
            {label ?? `${Math.round(value)}`}
        </div>
        </div>
    );
}
