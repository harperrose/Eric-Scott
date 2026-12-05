import Link from "next/link";
import type { PortfolioProject, RelatedProject } from "@/lib/projects";
import { plainText } from "@/lib/projects";

function Card({
  slug,
  name,
  description,
  hero,
}: {
  slug: string;
  name: string;
  description: string;
  hero: RelatedProject["hero"];
}) {
  const summary = plainText(description);
  return (
    <li className="project-card">
      <Link href={`/projects/${slug}`}>
        {hero ? (
          <img src={hero.url} alt={hero.alt || ""} />
        ) : (
          <div className="project-card-placeholder" aria-hidden="true" />
        )}
        <div>
          <h3>{name}</h3>
          {summary ? <p>{summary}</p> : null}
        </div>
      </Link>
    </li>
  );
}

export function ProjectList({ projects }: { projects: PortfolioProject[] }) {
  return (
    <ul className="project-grid">
      {projects.map((project) => (
        <Card
          key={project.slug}
          slug={project.slug}
          name={project.name}
          description={project.description}
          hero={project.hero}
        />
      ))}
    </ul>
  );
}

export function RelatedProjects({ projects }: { projects: RelatedProject[] }) {
  if (projects.length === 0) {
    return null;
  }
  return (
    <section className="panel" aria-labelledby="related-heading">
      <h2 id="related-heading" className="section-label">
        Related projects
      </h2>
      <ul className="project-grid">
        {projects.map((project) => (
          <Card key={project.slug} {...project} />
        ))}
      </ul>
    </section>
  );
}
