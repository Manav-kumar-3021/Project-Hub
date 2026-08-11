import React, { useState, useId } from 'react';

export default function Input({
  label,
  name,
  type = 'text',
  placeholder,
  error,
  register,
  disabled = false,
  className = '',
  id,
}) {
  const [focused, setFocused] = useState(false);
  const autoId = useId();
  const inputId = id || name || autoId;

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1)',
    width: '100%',
  };

  const labelStyle = {
    fontSize: 'var(--font-sm)',
    color: focused ? 'var(--color-cyan)' : 'var(--color-text-mid)',
    fontWeight: '500',
    transition: 'color var(--duration-fast) var(--ease-out)',
  };

  const wrapStyle = {
    position: 'relative',
    borderRadius: 'var(--radius-md)',
  };

  const inputStyle = {
    width: '100%',
    padding: 'var(--space-3)',
    backgroundColor: 'var(--color-ink-900)',
    border: `1px solid ${error ? 'var(--color-error)' : focused ? 'var(--color-cyan)' : 'var(--color-border-default)'}`,
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-hi)',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--font-base)',
    outline: 'none',
    boxShadow: focused && !error ? '0 0 0 3px color-mix(in srgb, var(--color-cyan) 25%, transparent)' : 'none',
    transition: 'border-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)',
    cursor: disabled ? 'not-allowed' : 'text',
    opacity: disabled ? 0.5 : 1,
  };

  const errorStyle = {
    fontSize: 'var(--font-xs)',
    color: 'var(--color-error)',
    marginTop: '2px',
  };

  const reg = typeof register === 'function' ? register(name) : (register || {});

  return (
    <div style={containerStyle} className={className}>
      {label && (
        <label htmlFor={inputId} style={labelStyle}>
          {label}
        </label>
      )}
      <div style={wrapStyle}>
        <input
          id={inputId}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          style={inputStyle}
          onFocus={(e) => { setFocused(true); reg.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); reg.onBlur?.(e); }}
          {...reg}
        />
      </div>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
}
