import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectSetupNotice } from "@/components/project-setup";
import { ProjectView } from "@/components/project-view";
import { plainText, getProject, ProjectCatalogError } from "@/lib/projects";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const project = await getProject(slug);
    if (!project) {
      return { title: "Project" };
    }
    return {
      title: project.name,
      description: plainText(project.description) || undefined,
    };
  } catch {
    return { title: "Project" };
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  try {
    const project = await getProject(slug);
    if (!project) {
      notFound();
    }
    return <ProjectView project={project} />;
  } catch (error) {
    if (error instanceof ProjectCatalogError) {
      return <ProjectSetupNotice />;
    }
    throw error;
  }
}
