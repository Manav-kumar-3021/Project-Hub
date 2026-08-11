import React from 'react';

const sizeMap = { sm: 28, md: 40, lg: 56, xl: 88 };

export default function Avatar({ src, name = '', size = 'md', online = false }) {
    const dim = typeof size === 'number' ? size : sizeMap[size] || sizeMap.md;
    const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('') || '?';

    return (
        <div style={{ position: 'relative', width: dim, height: dim, flexShrink: 0 }}>
        <div
            style={{
            width: dim,
            height: dim,
            borderRadius: 'var(--radius-full)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: src ? 'none' : 'var(--gradient-primary)',
            color: '#fff',
            fontWeight: 700,
            fontSize: dim * 0.38,
            border: '2px solid var(--color-border-default)',
            }}
        >
            {src ? (
            <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
            initials
            )}
        </div>
        {online && (
            <span
            style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: Math.max(10, dim * 0.24),
                height: Math.max(10, dim * 0.24),
                borderRadius: '50%',
                background: 'var(--color-success)',
                boxShadow: 'var(--shadow-glow-success), 0 0 0 2px var(--color-ink-950)',
            }}
            />
        )}
        </div>
    );
}
