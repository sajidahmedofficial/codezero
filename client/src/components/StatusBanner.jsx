export default function StatusBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  return (
    <div className={`banner banner-${type}`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button type="button" className="banner-close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      )}
    </div>
  );
}
