import Link from "next/link";
import { ProjectList } from "@/components/project-list";
import { ProjectSetupNotice } from "@/components/project-setup";
import { EmptyState, ErrorState } from "@/components/status";
import { errorMessage } from "@/lib/buttercms";
import { getProjects, ProjectCatalogError } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  try {
    const projects = await getProjects();
    return (
      <section className="panel" aria-labelledby="projects-heading">
        <h1 id="projects-heading" className="section-label">
          Projects
        </h1>
        {projects.length === 0 ? (
          <EmptyState message="No portfolio projects have been published yet." />
        ) : (
          <ProjectList projects={projects} />
        )}
      </section>
    );
  } catch (error) {
    if (error instanceof ProjectCatalogError) {
      return (
        <section className="panel" aria-labelledby="projects-heading">
          <h1 id="projects-heading" className="section-label">
            Projects
          </h1>
          <ProjectSetupNotice />
          <p className="back-link">
            <Link href="/">Back home</Link>
          </p>
        </section>
      );
    }
    return (
      <ErrorState
        title="Could not load portfolio projects"
        message={errorMessage(error)}
      />
    );
  }
}
