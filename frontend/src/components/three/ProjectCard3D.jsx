import React, { useRef } from 'react';

/**
 * Pointer-driven hover-tilt wrapper for project cards across the app
 * (grid/list/search results). CSS 3D transform rather than an R3F
 * scene — same "tilt" feel at a fraction of the cost, appropriate for
 * something repeated dozens of times per page.
 */
export default function ProjectCard3D({ children, className = '', style = {}, onClick }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0) scale(1.015)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale(1)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={`tilt-card ${className}`}
      style={{ transition: 'transform var(--duration-base) var(--ease-out)', ...style }}
    >
      {children}
    </div>
  );
}
