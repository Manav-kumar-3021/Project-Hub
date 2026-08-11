import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const ToastContext = createContext(null);
let toastCount = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info') => {
    const id = ++toastCount;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 5000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

function ToastContainer({ toasts, removeToast }) {
  const containerStyle = {
    position: 'fixed',
    top: 'var(--space-4)',
    right: 'var(--space-4)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
    zIndex: 9999,
  };

  return (
    <div style={containerStyle}>
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ toast, onClose }) {
  const typeColors = {
    success: 'var(--color-success)',
    error: 'var(--color-error)',
    warning: 'var(--color-warning)',
    info: 'var(--color-cyan)',
  };
  const glow = {
    success: 'var(--shadow-glow-success)',
    error: 'var(--shadow-glow-error)',
    warning: 'var(--shadow-glow-warning)',
    info: 'var(--shadow-glow-accent)',
  };
  const color = typeColors[toast.type] || typeColors.info;

  const style = {
    padding: 'var(--space-3) var(--space-4)',
    color: 'var(--color-text-hi)',
    borderLeft: `3px solid ${color}`,
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--font-sm)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    minWidth: '260px',
    background: 'color-mix(in srgb, var(--color-ink-800) 75%, transparent)',
    backdropFilter: 'blur(var(--elevation-glass-blur))',
    WebkitBackdropFilter: 'blur(var(--elevation-glass-blur))',
    boxShadow: `var(--elevation-floating-shadow), ${glow[toast.type] || glow.info}`,
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 60, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.95 }}
      layout
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={style}
    >
      <span>{toast.message}</span>
      <button
        onClick={onClose}
        aria-label="Close toast"
        className="focus-ring"
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--color-text-mid)',
          cursor: 'pointer',
          marginLeft: 'var(--space-2)',
          fontSize: 'var(--font-lg)',
          lineHeight: 1,
        }}
      >
        &times;
      </button>
    </motion.div>
  );
}
