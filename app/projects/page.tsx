import { ProjectList } from "@/components/project-list";
import { EmptyState, ErrorState } from "@/components/status";
import { errorMessage } from "@/lib/arena";
import { getProjects } from "@/lib/projects";

export const revalidate = 300;

export default async function ProjectsPage() {
  try {
    const projects = await getProjects();
    return (
      <section className="panel" aria-labelledby="projects-heading">
        <h1 id="projects-heading" className="section-label">
          Projects
        </h1>
        {projects.length === 0 ? (
          <EmptyState message="Add Are.na channel slugs in ARENA_PROJECT_CHANNELS to publish projects." />
        ) : (
          <ProjectList projects={projects} />
        )}
      </section>
    );
  } catch (error) {
    return (
      <ErrorState
        title="Could not load portfolio projects"
        message={errorMessage(error)}
      />
    );
  }
}
