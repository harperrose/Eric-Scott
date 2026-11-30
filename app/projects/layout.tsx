import { SiteHeader } from "@/components/site-header";

export default function ProjectsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="shell">
      <SiteHeader current="projects" note="Portfolio" />
      {children}
    </main>
  );
}
