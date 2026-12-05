import type { ArenaPost } from "@/lib/arena";
import { EmptyState } from "@/components/status";

function formatPublished(value: string | null) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function PostList({ posts }: { posts: ArenaPost[] }) {
  if (posts.length === 0) {
    return <EmptyState message="This Are.na channel has no blocks yet." />;
  }

  return (
    <ol className="post-list">
      {posts.map((post) => {
        const published = formatPublished(post.published);
        return (
          <li key={post.id}>
            <article>
              {post.image ? (
                <img src={post.image} alt={post.imageAlt} />
              ) : (
                <div className="project-card-placeholder" aria-hidden="true" />
              )}
              <div>
                <p className="post-meta">
                  <span>{post.author}</span>
                  {published ? (
                    <time dateTime={post.published}>{published}</time>
                  ) : null}
                </p>
                <h3>
                  {post.url ? (
                    <a href={post.url}>{post.title}</a>
                  ) : (
                    post.title
                  )}
                </h3>
                {post.summary ? <p>{post.summary}</p> : null}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
