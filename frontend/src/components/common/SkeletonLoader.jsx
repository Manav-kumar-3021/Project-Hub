import React from 'react';

export default function SkeletonLoader({
  width = '100%',
  height = '20px',
  borderRadius = 'var(--radius-md)',
  count = 1,
}) {
  const getStyle = () => ({
    width,
    height,
    borderRadius,
    marginBottom: 'var(--space-2)',
    backgroundImage: 'linear-gradient(90deg, var(--color-ink-800) 0%, var(--color-ink-600) 50%, var(--color-ink-800) 100%)',
    backgroundSize: '200% 100%',
    animation: 'ph-shimmer 1.6s ease-in-out infinite',
  });

  const loaders = [];
  for (let i = 0; i < count; i++) {
    loaders.push(<div key={i} style={getStyle()} />);
  }

  return (
    <>
      <style>{`@keyframes ph-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
      <div style={{ width: '100%' }}>{loaders}</div>
    </>
  );
}
