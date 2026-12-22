"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PortfolioNav, portfolioHref, type PortfolioView } from "@/components/portfolio-nav";
import type { AccountWork, HomeProject, HomeSlide } from "@/lib/projects";
import { centerIndex, PLACEHOLDER_YEAR } from "@/lib/year-mark";

type Slide = HomeSlide & { name: string; href: string };

// Channel slugs cannot contain a colon.
const ALL = ":all";
const UNCATEGORIZED = ":uncategorized";

function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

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
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState(0);
  const [category, setCategory] = useState(ALL);

  useEffect(() => {
    function syncView() {
      const current = new URLSearchParams(window.location.search).get("view");
      setView(current === "list" || current === "contact" ? current : initialView);
    }

    syncView();
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, [initialView]);

  const activeCategory = work?.categories.find(({ slug }) => slug === category);
  const accountItems = useMemo(() => {
    if (!work) return undefined;
    const categoryYears = new Map(work.categories.map(({ slug, year }) => [slug, year]));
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
  }, [work, category, activeCategory]);

  const slides: Slide[] = useMemo(() => accountItems
    ? accountItems.filter(({ image }) => image)
    : projects.flatMap((project) =>
        project.slides.map((slide) => ({ ...slide, name: project.name, href: projectHref(project.slug) })),
      ), [accountItems, projects]);
  const list = accountItems ?? projects.map(({ slug, name, year }) => ({
    id: slug, name, year, href: projectHref(slug),
  }));

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root || view !== "image") {
      return;
    }
    const rows = [...root.querySelectorAll<HTMLElement>("[data-row]")];
    const update = () => {
      const viewportMid = root.getBoundingClientRect().top + root.clientHeight / 2;
      setCenter(centerIndex(rows.map((row) => row.getBoundingClientRect()), viewportMid));
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    rows.forEach((row) => observer.observe(row));
    update();
    root.addEventListener("scroll", update, { passive: true });
    return () => {
      root.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [view, slides]);

  function choose(next: PortfolioView) {
    setView(next);
    const query = portfolioHref(next).slice(1);
    window.history.replaceState(null, "", `${window.location.pathname}${query}`);
  }

  function chooseCategory(next: string) {
    setCategory(next);
    setSelected(0);
    setCenter(0);
  }

  return (
    <main className="frame">
      <PortfolioNav view={view} onViewChange={choose} />

      {work && view !== "contact" ? (
        <div className="category-bar">
          <label>
            Category{" "}
            <select value={category} onChange={(event) => chooseCategory(event.target.value)}>
              <option value={ALL}>All work</option>
              {work.categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              <option value={UNCATEGORIZED}>Uncategorized</option>
            </select>
          </label>
          {activeCategory && <Link href={projectHref(activeCategory.slug)} prefetch={false}>Open project</Link>}
        </div>
      ) : null}

      {view === "image" ? (
        <div className="image-scroll" ref={scrollerRef} key={category}>
          {slides.length === 0 && <p className="portfolio-empty">No images here. Use List to see other work.</p>}
          {slides.map((slide, index) => {
            const focused = index === center;
            return (
              <section
                key={slide.id}
                data-row
                className={focused ? "image-row is-center" : "image-row"}
                aria-label={focused ? slide.name : undefined}
              >
                <p className="stage-year meta" title={slide.year ? undefined : "Placeholder year"}>
                  {slide.year || PLACEHOLDER_YEAR}
                </p>
                <Link
                  className="image-frame"
                  href={slide.href}
                  aria-label={`Open ${slide.name}`}
                  prefetch={false}
                >
                  {slide.image ? (
                    <img
                      src={slide.image}
                      alt={focused ? slide.alt || slide.name : ""}
                      width={slide.width}
                      height={slide.height}
                      loading={index > 2 ? "lazy" : undefined}
                    />
                  ) : (
                    <div className="image-empty" />
                  )}
                </Link>
                <p className="stage-caption meta">
                  {slide.caption ? <span>{slide.caption}</span> : null}
                </p>
              </section>
            );
          })}
        </div>
      ) : null}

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
    </main>
  );
}
