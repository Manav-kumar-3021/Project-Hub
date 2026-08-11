import React, { useRef } from 'react';
import { motion } from 'motion/react';

/**
 * Glass surface card. tilt=true adds a lightweight pointer-driven 3D
 * tilt (no R3F needed for this — it's a CSS perspective transform).
 * elevation controls which --elevation-* shadow/blur pair is used.
 */
export default function Card({
    children,
    tilt = false,
    elevation = 'glass',
    className = '',
    style = {},
    onClick,
    ...rest
    }) {
    const ref = useRef(null);

    const handleMouseMove = (e) => {
        if (!tilt || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        ref.current.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`;
    };

    const handleMouseLeave = () => {
        if (!tilt || !ref.current) return;
        ref.current.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
    };

    return (
        <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        className={`glass tilt-card ${className}`}
        style={{
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-6)',
            boxShadow: `var(--elevation-${elevation}-shadow)`,
            backdropFilter: `blur(var(--elevation-${elevation}-blur))`,
            WebkitBackdropFilter: `blur(var(--elevation-${elevation}-blur))`,
            cursor: onClick ? 'pointer' : 'default',
            ...style,
        }}
        whileHover={onClick || tilt ? { y: -2 } : {}}
        {...rest}
        >
        {children}
        </motion.div>
    );
}
