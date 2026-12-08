import Link from "next/link";
import { imageUrl, safeUrl, type ArenaContent } from "@/lib/arena";
import type { ChannelProject } from "@/lib/projects";
import { PLACEHOLDER_YEAR } from "@/lib/year-mark";

function BlockRow({ block }: { block: ArenaContent }) {
  const title = block.title?.trim();
  const description = block.description?.plain?.trim();

  if (block.type === "Text") {
    const text = block.content?.plain?.trim() || title;
    return (
      <li className="project-text-row">
        {text && <p>{text}</p>}
        {description && description !== text && <p>{description}</p>}
      </li>
    );
  }

  const image = imageUrl(block) || safeUrl(block.embed?.thumbnail_url);
  const label = title || block.attachment?.filename || block.embed?.title || block.type;
  const link =
    block.type === "Channel" && block.slug
      ? `https://www.are.na/${encodeURIComponent(block.owner?.slug || "channel")}/${encodeURIComponent(block.slug)}`
      : safeUrl(block.attachment?.url) ||
        safeUrl(block.source?.url) ||
        safeUrl(block.embed?.source_url) ||
        safeUrl(block.embed?.url) ||
        `https://www.are.na/block/${block.id}`;
  const photo = image && (
    <img
      className="project-photo"
      src={image}
      alt={block.image?.alt_text || label}
      width={block.image?.width ?? undefined}
      height={block.image?.height ?? undefined}
      loading="lazy"
    />
  );

  if (block.type === "Image" && photo) {
    return (
      <li>
        <figure>
          {photo}
          {(title || description) && (
            <figcaption className="project-block-copy">
              {title && <div>{title}</div>}
              {description && <div>{description}</div>}
            </figcaption>
          )}
        </figure>
      </li>
    );
  }

  return (
    <li>
      {photo}
      <div className="project-block-copy">
        <a href={link}>{label}</a>
        {description && <p>{description}</p>}
      </div>
    </li>
  );
}

export function ProjectView({ project }: { project: ChannelProject }) {
  return (
    <main className="project-page">
      <nav className="bar project-nav" aria-label="Portfolio views">
        <Link href="/">Image</Link>
        <Link href="/?view=list">List</Link>
      </nav>
      <article>
        <header className="project-intro">
          <div className="project-heading">
            <span className="work-year" title={project.year ? undefined : "Placeholder year"}>
              {project.year || PLACEHOLDER_YEAR}
            </span>
            <h1 className="project-title">{project.name}</h1>
          </div>
          {project.description && <p>{project.description}</p>}
        </header>
        {project.blocks.length > 0 ? (
          <ul className="project-blocks" aria-label="Channel contents">
            {project.blocks.map((block, index) => (
              <BlockRow key={`${block.type}-${block.id}-${index}`} block={block} />
            ))}
          </ul>
        ) : (
          <p className="project-block-copy">This channel has no blocks yet.</p>
        )}
      </article>
    </main>
  );
}
