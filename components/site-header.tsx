import Link from "next/link";

export function SiteHeader({
  note,
  current,
}: {
  note?: string;
  current?: "projects";
}) {
  return (
    <header className="masthead">
      <Link className="mark" href="/">
        Eric Scott
      </Link>
      <nav className="masthead-nav" aria-label="Primary">
        <Link
          href="/projects"
          aria-current={current === "projects" ? "page" : undefined}
        >
          Projects
        </Link>
      </nav>
      {note ? <p className="masthead-note">{note}</p> : null}
    </header>
  );
}
