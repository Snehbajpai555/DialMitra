import { X, AlertCircle } from 'lucide-react';

export function Modal({ open, title, onClose, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <header className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}

export function Alert({ error }) {
  if (!error) return null;
  return <div className="alert"><AlertCircle size={17}/><span>{error}</span></div>;
}

export function EmptyState({ title='No records found', text='Create a new record to get started.' }) {
  return <div className="empty-state"><strong>{title}</strong><span>{text}</span></div>;
}

export function StatusBadge({ value }) {
  const normalized = String(value || '').toLowerCase();
  const className = ['active','running','approved','connected','won','qualified'].includes(normalized) ? 'success'
    : ['paused','draft','pending','follow-up'].includes(normalized) ? 'warning' : 'neutral';
  return <span className={`status-badge ${className}`}>{value || 'Unknown'}</span>;
}
