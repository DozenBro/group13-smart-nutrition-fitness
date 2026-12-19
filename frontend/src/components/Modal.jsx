import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, busy, children, className = '' }) {
  const dialog = useRef(null);
  const id = useId();
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    node.querySelector('input,select')?.focus();
    return () => node.close();
  }, []);
  return (
    <dialog className={className} ref={dialog} aria-labelledby={id}
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <div className="section-heading">
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Close" disabled={busy} onClick={onClose}><X size={18} /></button>
      </div>
      {children}
    </dialog>
  );
}
