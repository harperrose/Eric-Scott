"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="frame">
      <header className="bar">
        <span className="brand">Eric Daniel</span>
      </header>
      <section className="contact-view" role="alert">
        <div>
          <p className="work-name">Could not load this page</p>
          <p>{error.message}</p>
          <button type="button" className="contact" onClick={reset}>
            Try again
          </button>
        </div>
      </section>
    </main>
  );
}
