import { notFound } from "next/navigation";
import { ProjectView } from "@/components/project-view";
import { getProject, projectChannelSlugs } from "@/lib/projects";

export async function generateStaticParams() {
  const slugs = await projectChannelSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) {
    notFound();
  }
  return <ProjectView project={project} />;
}
