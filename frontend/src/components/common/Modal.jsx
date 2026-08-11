import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function Modal({ isOpen, onClose, title, children, maxWidth = '520px' }) {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = '';
        };
    }, [isOpen, onClose]);

    if (typeof document === 'undefined') return null;

    return createPortal(
        <AnimatePresence>
        {isOpen && (
            <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(5,5,10,0.7)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10000,
                padding: 'var(--space-4)',
            }}
            >
            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="glass"
                style={{
                width: '100%',
                maxWidth,
                borderRadius: 'var(--radius-2xl)',
                padding: 'var(--space-8)',
                boxShadow: 'var(--elevation-modal-shadow)',
                backdropFilter: 'blur(var(--elevation-modal-blur))',
                WebkitBackdropFilter: 'blur(var(--elevation-modal-blur))',
                maxHeight: '90vh',
                overflowY: 'auto',
                }}
            >
                {title && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
                    <h3 style={{ fontSize: 'var(--font-xl)', color: 'var(--color-text-hi)' }}>{title}</h3>
                    <button
                    onClick={onClose}
                    aria-label="Close"
                    className="focus-ring"
                    style={{ background: 'none', border: 'none', color: 'var(--color-text-mid)', fontSize: 'var(--font-xl)', cursor: 'pointer' }}
                    >
                    &times;
                    </button>
                </div>
                )}
                {children}
            </motion.div>
            </motion.div>
        )}
        </AnimatePresence>,
        document.body
    );
}
