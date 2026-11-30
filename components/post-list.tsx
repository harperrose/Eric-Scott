import type { ButterPost } from "@/lib/buttercms";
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

function authorName(post: ButterPost) {
  const name = [post.author?.first_name, post.author?.last_name]
    .filter(Boolean)
    .join(" ");
  return name || "Unknown author";
}

export function PostList({ posts }: { posts: ButterPost[] }) {
  if (posts.length === 0) {
    return <EmptyState message="No blog posts have been published yet." />;
  }

  return (
    <ol className="post-list">
      {posts.map((post) => {
        const published = formatPublished(post.published);
        return (
          <li key={post.slug}>
            <article>
              {post.featured_image ? (
                <img
                  src={post.featured_image}
                  alt={post.featured_image_alt || ""}
                />
              ) : null}
              <div>
                <p className="post-meta">
                  <span>{authorName(post)}</span>
                  {published ? <time dateTime={post.published ?? undefined}>{published}</time> : null}
                </p>
                <h3>{post.title}</h3>
                {post.summary ? <p>{post.summary}</p> : null}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
