import Link from "next/link";
import { EmptyState } from "@/components/status";

export default function ProjectNotFound() {
  return (
    <section className="panel">
      <h1 className="section-label">Project</h1>
      <EmptyState message="That project is not published." />
      <p className="back-link">
        <Link href="/projects">All projects</Link>
      </p>
    </section>
  );
}
