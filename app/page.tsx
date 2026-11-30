import { LandingPageView } from "@/components/landing-page";
import { PostList } from "@/components/post-list";
import { ErrorState } from "@/components/status";
import {
  errorMessage,
  getLandingPage,
  getLatestPosts,
} from "@/lib/buttercms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [pageResult, postsResult] = await Promise.allSettled([
    getLandingPage(),
    getLatestPosts(6),
  ]);

  const pageTitle =
    pageResult.status === "fulfilled"
      ? pageResult.value.fields.seo?.title || pageResult.value.name
      : "Eric Scott";

  return (
    <main className="shell">
      <header className="masthead">
        <p className="mark">Eric Scott</p>
        <p className="masthead-note">{pageTitle}</p>
      </header>

      <section aria-labelledby="landing-heading" className="panel">
        <h2 id="landing-heading" className="section-label">
          Landing page
        </h2>
        {pageResult.status === "fulfilled" ? (
          <LandingPageView page={pageResult.value} />
        ) : (
          <ErrorState
            title="Could not load the landing page"
            message={errorMessage(pageResult.reason)}
          />
        )}
      </section>

      <section aria-labelledby="posts-heading" className="panel">
        <h2 id="posts-heading" className="section-label">
          Latest posts
        </h2>
        {postsResult.status === "fulfilled" ? (
          <PostList posts={postsResult.value.posts} />
        ) : (
          <ErrorState
            title="Could not load blog posts"
            message={errorMessage(postsResult.reason)}
          />
        )}
      </section>
    </main>
  );
}
