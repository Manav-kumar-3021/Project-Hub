import React from 'react';
import { motion } from 'motion/react';
import Spinner from './Spinner';

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  children,
  type = 'button',
  onClick,
  className = '',
  id,
  ...rest
}) {
  const getStyles = () => {
    const base = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-2)',
      borderRadius: 'var(--radius-md)',
      fontFamily: 'var(--font-sans)',
      fontWeight: '600',
      cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      border: '1px solid transparent',
      transition: `transform var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out), border-color var(--duration-fast) var(--ease-out), background var(--duration-fast) var(--ease-out)`,
      outline: 'none',
    };

    const variants = {
      primary: {
        backgroundImage: 'var(--gradient-primary)',
        color: '#fff',
        boxShadow: '0 2px 0 0 rgba(255,255,255,0.15) inset, 0 6px 16px -6px rgba(99,102,241,0.6)',
      },
      accent: {
        backgroundImage: 'var(--gradient-accent)',
        color: 'var(--color-text-inverse)',
        boxShadow: '0 2px 0 0 rgba(255,255,255,0.25) inset, 0 6px 16px -6px rgba(34,211,238,0.6)',
      },
      secondary: {
        backgroundColor: 'var(--color-ink-800)',
        color: 'var(--color-text-hi)',
        border: '1px solid var(--color-border-default)',
      },
      ghost: {
        backgroundColor: 'transparent',
        color: 'var(--color-text-mid)',
      },
      danger: {
        backgroundColor: 'var(--color-error)',
        color: '#fff',
      },
    };

    const sizes = {
      sm: { padding: 'var(--space-1) var(--space-3)', fontSize: 'var(--font-sm)' },
      md: { padding: 'var(--space-2) var(--space-5)', fontSize: 'var(--font-base)' },
      lg: { padding: 'var(--space-3) var(--space-8)', fontSize: 'var(--font-lg)' },
    };

    return { ...base, ...variants[variant], ...sizes[size] };
  };

  const isGlow = variant === 'primary' || variant === 'accent';

  return (
    <motion.button
      id={id}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      style={getStyles()}
      className={`focus-ring ${className}`}
      whileHover={
        !disabled && !isLoading
          ? {
              scale: 1.03,
              boxShadow: isGlow
                ? `0 2px 0 0 rgba(255,255,255,0.2) inset, ${variant === 'primary' ? 'var(--shadow-glow-primary)' : 'var(--shadow-glow-accent)'}`
                : undefined,
            }
          : {}
      }
      whileTap={!disabled && !isLoading ? { scale: 0.97 } : {}}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      aria-busy={isLoading}
      aria-disabled={disabled}
      {...rest}
    >
      {isLoading && <Spinner size={size} color="currentColor" />}
      {children}
    </motion.button>
  );
}
