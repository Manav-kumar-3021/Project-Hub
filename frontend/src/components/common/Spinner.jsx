import React from 'react';

const sizeMap = { sm: 16, md: 24, lg: 32 };

export default function Spinner({ size = 'md', color = 'currentColor' }) {
  const dim = sizeMap[size] || sizeMap.md;
  const gradId = 'ph-spinner-gradient';
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ animation: 'ph-spin 0.8s linear infinite' }}
    >
      <style>{`@keyframes ph-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color === 'currentColor' ? 'var(--color-violet)' : color} />
          <stop offset="100%" stopColor={color === 'currentColor' ? 'var(--color-fuchsia)' : color} />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color === 'currentColor' ? `url(#${gradId})` : color}
        strokeWidth="3"
        strokeDasharray="32"
        strokeLinecap="round"
      />
    </svg>
  );
}
