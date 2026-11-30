import Link from "next/link";
import { LandingPageView } from "@/components/landing-page";
import { ProjectList } from "@/components/project-list";
import { PostList } from "@/components/post-list";
import { SiteHeader } from "@/components/site-header";
import { EmptyState, ErrorState } from "@/components/status";
import {
  errorMessage,
  getLandingPage,
  getLatestPosts,
} from "@/lib/buttercms";
import { getProjects, ProjectCatalogError } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [pageResult, postsResult, projectsResult] = await Promise.allSettled([
    getLandingPage(),
    getLatestPosts(6),
    getProjects(),
  ]);

  const pageTitle =
    pageResult.status === "fulfilled"
      ? pageResult.value.fields.seo?.title || pageResult.value.name
      : "Eric Scott";

  return (
    <main className="shell">
      <SiteHeader note={pageTitle} />

      <section aria-labelledby="projects-heading" className="panel">
        <h2 id="projects-heading" className="section-label">
          Projects
        </h2>
        <ProjectsSection result={projectsResult} />
      </section>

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

function ProjectsSection({
  result,
}: {
  result: PromiseSettledResult<Awaited<ReturnType<typeof getProjects>>>;
}) {
  if (result.status === "rejected") {
    if (result.reason instanceof ProjectCatalogError) {
      return (
        <>
          <EmptyState message="Add a Project page type in ButterCMS to publish portfolio work." />
          <p className="back-link">
            <Link href="/projects">Project setup</Link>
          </p>
        </>
      );
    }
    return (
      <ErrorState
        title="Could not load portfolio projects"
        message={errorMessage(result.reason)}
      />
    );
  }

  if (result.value.length === 0) {
    return <EmptyState message="No portfolio projects have been published yet." />;
  }

  return (
    <>
      <ProjectList projects={result.value.slice(0, 3)} />
      <p className="back-link">
        <Link href="/projects">All projects</Link>
      </p>
    </>
  );
}
