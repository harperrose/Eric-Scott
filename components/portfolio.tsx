"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { imageSizes, PortfolioNav, portfolioHref, type ImageSize, type PortfolioView } from "@/components/portfolio-nav";
import { ProjectGallery, projectHref } from "@/components/project-gallery";
import type { AccountWork, HomeProject } from "@/lib/projects";
import { PLACEHOLDER_YEAR, sortByTimelineYear } from "@/lib/year-mark";

// Channel slugs cannot contain a colon.
const ALL = ":all";
const UNCATEGORIZED = ":uncategorized";

export function Portfolio({
  initialView = "image",
  projects,
  work,
}: {
  initialView?: PortfolioView;
  projects: HomeProject[];
  work?: AccountWork;
}) {
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState(0);
  const [category, setCategory] = useState(ALL);
  const [size, setSize] = useState<ImageSize>("Big");
  const [galleryKey, setGalleryKey] = useState(0);

  useEffect(() => {
    function syncView() {
      const params = new URLSearchParams(window.location.search);
      const current = params.get("view");
      setView(current === "list" || current === "contact" || current === "about" ? current : initialView);
      setSize(imageSizes.find((option) => option.toLowerCase() === params.get("size")) ?? "Big");
    }

    syncView();
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, [initialView]);

  const activeCategory = projects.find(({ slug }) => slug === category);
  const accountItems = useMemo(() => {
    if (!work) return undefined;
    const categoryYears = new Map(projects.map(({ slug, year }) => [slug, year]));
    return work.items
      .filter(({ categories }) =>
        category === ALL ||
        (category === UNCATEGORIZED ? categories.length === 0 : categories.includes(category)),
      )
      .map((item) => {
        const slug = activeCategory?.slug ?? item.categories[0];
        return {
          ...item,
          year: item.year || (slug && categoryYears.get(slug)) || "",
          href: slug ? projectHref(slug) : `https://www.are.na/block/${item.blockId}`,
        };
      });
  }, [work, projects, category, activeCategory]);

  const list = accountItems ?? projects.map(({ slug, name, year }) => ({
    id: slug, name, year, href: projectHref(slug),
  }));
  const gallery = useMemo(() => sortByTimelineYear(projects.filter(({ cover }) => cover)), [projects]);

  function choose(next: PortfolioView, nextSize?: ImageSize) {
    if (next === "image" && !nextSize) setGalleryKey((key) => key + 1);
    if (nextSize) setSize(nextSize);
    setView(next);
    const query = portfolioHref(next, nextSize ?? size).slice(1);
    window.history.replaceState(null, "", `${window.location.pathname}${query}`);
  }

  function chooseCategory(next: string) {
    setCategory(next);
    setSelected(0);
  }

  const navigation = <PortfolioNav view={view} size={size} onNavigate={choose} />;

  return (
    <main className="frame" data-view={view}>
      {work && view === "list" ? (
        <div className="category-bar">
          <label>
            Category{" "}
            <select value={category} onChange={(event) => chooseCategory(event.target.value)}>
              <option value={ALL}>All work</option>
              {projects.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              <option value={UNCATEGORIZED}>Uncategorized</option>
            </select>
          </label>
          {activeCategory && <Link href={projectHref(activeCategory.slug)} prefetch={false}>Open project</Link>}
        </div>
      ) : null}

      {view === "image" && (
        <ProjectGallery
          key={galleryKey}
          projects={gallery}
          size={size}
          navigation={navigation}
        />
      )}

      {view === "list" ? (
        list.length === 0 ? <p className="portfolio-empty">No work in this category yet.</p> : (
          <ol className="work-list" key={category}>
            {list.map((item, index) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  prefetch={false}
                  data-active={selected === index ? "true" : "false"}
                  onMouseEnter={() => setSelected(index)}
                  onFocus={() => setSelected(index)}
                >
                  <span className="work-year" title={item.year ? undefined : "Placeholder year"}>
                    {item.year || PLACEHOLDER_YEAR}
                  </span>
                  <span className="work-name">{item.name}</span>
                </Link>
              </li>
            ))}
          </ol>
        )
      ) : null}

      {view === "contact" ? (
        <section className="contact-view" aria-label="Contact">
          <p className="work-name">Eric Daniel</p>
        </section>
      ) : null}

      {view === "about" && (
        <section className="contact-view" aria-label="About">
          <div>
            <h1 className="work-name">Eric Daniel</h1>
            <p>Selected work.</p>
          </div>
        </section>
      )}

      {view !== "image" && navigation}
    </main>
  );
}
