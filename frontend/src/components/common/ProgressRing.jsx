import React from 'react';

/**
 * 2D SVG progress ring (used inline / in lists). The 3D version for
 * hero moments (ProfilePage reputation) is components/three/ProgressOrb3D.
 */
export default function ProgressRing({ value = 0, size = 64, strokeWidth = 6, label, gradient = 'primary' }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(100, value));
    const offset = circumference - (clamped / 100) * circumference;
    const gradId = `ph-ring-${gradient}-${size}`;

    return (
        <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                {gradient === 'accent' ? (
                <>
                    <stop offset="0%" stopColor="var(--color-cyan)" />
                    <stop offset="100%" stopColor="var(--color-emerald)" />
                </>
                ) : (
                <>
                    <stop offset="0%" stopColor="var(--color-violet)" />
                    <stop offset="50%" stopColor="var(--color-indigo)" />
                    <stop offset="100%" stopColor="var(--color-fuchsia)" />
                </>
                )}
            </linearGradient>
            </defs>
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-ink-700)" strokeWidth={strokeWidth} />
            <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s var(--ease-out)' }}
            />
        </svg>
        <div
            style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: size * 0.22,
            fontWeight: 700,
            color: 'var(--color-text-hi)',
            }}
        >
            {label ?? `${Math.round(clamped)}%`}
        </div>
        </div>
    );
}
