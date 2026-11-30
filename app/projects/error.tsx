"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="status status-error" role="alert">
      <p className="status-kicker">Error</p>
      <h1>Could not load portfolio projects</h1>
      <p>{error.message || "ButterCMS returned an unexpected error."}</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
