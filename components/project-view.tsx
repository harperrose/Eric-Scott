import type { PortfolioProject } from "@/lib/projects";
import { RelatedProjects } from "@/components/project-list";

function RichText({ value }: { value: string }) {
  const text = value.trim();
  if (!text) {
    return null;
  }
  if (/<\/?[a-z][\s\S]*>/i.test(text)) {
    return <div className="rich-text" dangerouslySetInnerHTML={{ __html: text }} />;
  }
  return <p>{text}</p>;
}

export function ProjectView({ project }: { project: PortfolioProject }) {
  return (
    <article className="project">
      {project.hero ? (
        <img
          className="project-hero"
          src={project.hero.url}
          alt={project.hero.alt || ""}
        />
      ) : null}
      <h1 className="project-title">{project.name}</h1>
      {project.description ? (
        <div className="project-overview">
          <RichText value={project.description} />
        </div>
      ) : null}
      {project.body ? (
        <div className="project-body">
          <RichText value={project.body} />
        </div>
      ) : null}
      {project.gallery.length > 0 ? (
        <section aria-labelledby="gallery-heading">
          <h2 id="gallery-heading" className="section-label">
            Gallery
          </h2>
          <ul className="gallery">
            {project.gallery.map((image, index) => (
              <li key={`${image.url}-${index}`}>
                <figure>
                  <img src={image.url} alt={image.alt || image.caption || ""} />
                  {image.caption ? <figcaption>{image.caption}</figcaption> : null}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <RelatedProjects projects={project.related} />
    </article>
  );
}
