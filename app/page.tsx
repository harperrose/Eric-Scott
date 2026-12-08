import { Portfolio } from "@/components/portfolio";
import { errorMessage } from "@/lib/arena";
import { getHomeProjects } from "@/lib/projects";

export const revalidate = 300;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const initialView = view === "list" || view === "contact" ? view : "image";
  try {
    const projects = await getHomeProjects();
    return <Portfolio initialView={initialView} projects={projects} />;
  } catch (error) {
    return (
      <main className="frame">
        <header className="bar">
          <span className="brand">Eric Daniel</span>
        </header>
        <section className="contact-view" role="alert">
          <p className="work-name">{errorMessage(error)}</p>
        </section>
      </main>
    );
  }
}
