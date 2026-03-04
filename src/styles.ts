import React from 'react';

export const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
  background: 'rgba(5, 8, 20, 0.8)', backdropFilter: 'blur(8px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
  padding: '1.5rem',
};

export const modalBoxStyle: React.CSSProperties = {
  width: '100%', maxWidth: '520px', padding: '2.5rem',
  display: 'flex', flexDirection: 'column', gap: '1.5rem',
  position: 'relative',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
};

export const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)',
  borderRadius: '8px', padding: '0.7rem 1rem', color: 'white',
  outline: 'none', width: '100%', fontSize: '0.9rem',
};

export const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' };

export const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: '80px', resize: 'vertical' as any };

export const labelStyle: React.CSSProperties = { fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'block' };
