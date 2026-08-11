import React from 'react';

const variantMap = {
    primary: { bg: 'var(--gradient-primary)', text: '#fff' },
    accent: { bg: 'var(--gradient-accent)', text: 'var(--color-text-inverse)' },
    success: { bg: 'var(--color-success)', text: '#fff' },
    warning: { bg: 'var(--color-warning)', text: '#1a1200' },
    error: { bg: 'var(--color-error)', text: '#fff' },
    info: { bg: 'var(--color-info)', text: '#001420' },
    neutral: { bg: 'var(--color-ink-700)', text: 'var(--color-text-mid)' },
};

export default function Badge({ children, variant = 'neutral', size = 'sm', style = {} }) {
    const v = variantMap[variant] || variantMap.neutral;
    const isGradient = variant === 'primary' || variant === 'accent';
    return (
        <span
        style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: size === 'sm' ? '2px 10px' : '4px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: size === 'sm' ? 'var(--font-xs)' : 'var(--font-sm)',
            fontWeight: 600,
            color: v.text,
            ...(isGradient ? { backgroundImage: v.bg } : { backgroundColor: v.bg }),
            ...style,
        }}
        >
        {children}
        </span>
    );
}
