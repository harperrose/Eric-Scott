"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="shell">
      <div className="status status-error" role="alert">
        <p className="status-kicker">Error</p>
        <h1>Could not load this page</h1>
        <p>{error.message || "ButterCMS returned an unexpected error."}</p>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
