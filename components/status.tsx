export function LoadingState({ label }: { label: string }) {
  return (
    <div className="status status-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="status status-error" role="alert">
      <p className="status-kicker">Error</p>
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="status status-empty">
      <p>{message}</p>
    </div>
  );
}
