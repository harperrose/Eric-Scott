import { notFound } from "next/navigation";
import { ProjectView } from "@/components/project-view";
import { getProject } from "@/lib/projects";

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
