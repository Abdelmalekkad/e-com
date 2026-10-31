import React, { useEffect } from 'react';

export default function Notification({ message, onOpenCart, onDismiss }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3500);

    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="toast-notification" role="status" aria-live="polite">
      <div className="toast-content">
        <span className="toast-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </span>
        <span className="toast-text">{message}</span>
      </div>
      <div className="toast-actions">
        {onOpenCart && (
          <button
            type="button"
            className="toast-btn-action"
            onClick={() => {
              onOpenCart();
              onDismiss();
            }}
          >
            Voir le panier
          </button>
        )}
        <button
          type="button"
          className="toast-dismiss-btn"
          onClick={onDismiss}
          aria-label="Fermer la notification"
        >
          ×
        </button>
      </div>
    </div>
  );
}
