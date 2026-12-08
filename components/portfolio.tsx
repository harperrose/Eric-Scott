"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PortfolioNav, portfolioHref, type PortfolioView } from "@/components/portfolio-nav";
import type { HomeProject } from "@/lib/projects";
import { centerIndex, PLACEHOLDER_YEAR } from "@/lib/year-mark";

type Slide = HomeProject["slides"][number] & { name: string; slug: string };

function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

export function Portfolio({
  initialView = "image",
  projects,
}: {
  initialView?: PortfolioView;
  projects: HomeProject[];
}) {
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState(0);

  const slides: Slide[] = projects.flatMap((project) =>
    project.slides.map((slide) => ({ ...slide, name: project.name, slug: project.slug })),
  );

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
  }, [view, projects]);

  function choose(next: PortfolioView) {
    setView(next);
    window.history.replaceState(null, "", portfolioHref(next));
  }

  return (
    <main className="frame">
      <PortfolioNav view={view} onViewChange={choose} />

      {view === "image" ? (
        <div className="image-scroll" ref={scrollerRef}>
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
                  href={projectHref(slide.slug)}
                  aria-label={`Open ${slide.name}`}
                  prefetch={false}
                >
                  {slide.image ? (
                    <img
                      src={slide.image}
                      alt={focused ? slide.alt || slide.name : ""}
                      width={slide.width}
                      height={slide.height}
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
        <ol className="work-list">
          {projects.map((project, index) => (
            <li key={project.slug}>
              <Link
                href={projectHref(project.slug)}
                prefetch={false}
                data-active={selected === index ? "true" : "false"}
                onMouseEnter={() => setSelected(index)}
                onFocus={() => setSelected(index)}
              >
                <span className="work-year" title={project.year ? undefined : "Placeholder year"}>
                  {project.year || PLACEHOLDER_YEAR}
                </span>
                <span className="work-name">{project.name}</span>
              </Link>
            </li>
          ))}
        </ol>
      ) : null}

      {view === "contact" ? (
        <section className="contact-view" aria-label="Contact">
          <p className="work-name">Eric Daniel</p>
        </section>
      ) : null}
    </main>
  );
}
