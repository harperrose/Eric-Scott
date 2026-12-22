"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { portfolioHref, type ImageSize } from "@/components/portfolio-nav";
import type { HomeProject } from "@/lib/projects";
import { TIMELINE_YEARS, timelineMarker, timelineYear } from "@/lib/year-mark";

export function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`;
}

export function ProjectGallery({
  projects,
  size,
  navigation,
}: {
  projects: HomeProject[];
  size: ImageSize;
  navigation: ReactNode;
}) {
  const gallery = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const masthead = useRef<HTMLHeadingElement>(null);
  const [atTop, setAtTop] = useState(true);
  const [active, setActive] = useState(0);
  const current = projects[active];
  const activeYear = current && timelineYear(current.year);
  const showIntro = atTop && !!current;

  useEffect(() => {
    const root = gallery.current;
    const scroll = scroller.current;
    const title = masthead.current;
    if (!root || !scroll || !title) return;

    let titleHeight = title.getBoundingClientRect().height;
    let slideHeight = scroll.clientHeight;

    const syncScroll = () => {
      const top = Math.max(0, scroll.scrollTop);
      const distance = Math.min(top, titleHeight);
      // The title leaves at 1px per scrolled pixel. The dock uses the same progress.
      root.style.setProperty("--intro-travel", `${distance}px`);
      root.style.setProperty("--intro-progress", String(titleHeight ? distance / titleHeight : 1));
      setAtTop(top === 0);
      if (slideHeight && projects.length) {
        setActive(Math.min(projects.length - 1, Math.round(top / slideHeight)));
      }
    };

    const resize = new ResizeObserver(() => {
      titleHeight = title.getBoundingClientRect().height;
      slideHeight = scroll.clientHeight;
      syncScroll();
    });
    resize.observe(title);
    resize.observe(scroll);
    scroll.addEventListener("scroll", syncScroll, { passive: true });
    syncScroll();
    return () => {
      resize.disconnect();
      scroll.removeEventListener("scroll", syncScroll);
    };
  }, [projects.length]);

  const projectsByYear = useMemo(() => {
    const groups = new Map<number, number[]>();
    projects.forEach((project, index) => {
      const year = timelineYear(project.year);
      const group = groups.get(year) ?? [];
      group.push(index);
      groups.set(year, group);
    });
    return groups;
  }, [projects]);

  function jump(index: number) {
    const scroll = scroller.current;
    if (scroll) scroll.scrollTo({ top: index * scroll.clientHeight });
  }

  return (
    <div className="project-gallery" ref={gallery} data-size={size} data-intro={showIntro} data-empty={!projects.length}>
      <div
        className="gallery-scroll"
        data-single={projects.length === 1}
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="Scroll through project images"
      >
        {projects.map(({ slug, name, cover }, index) => cover && (
          <section key={slug} className="gallery-slide" aria-label={name}>
            <Link href={projectHref(slug)} aria-label={`Open ${name}`} prefetch={false}>
              <img src={cover.url} alt={cover.alt} loading={index > 1 ? "lazy" : undefined} />
            </Link>
          </section>
        ))}
        {!current && (
          <p className="portfolio-empty">
            No project images yet. <Link href={portfolioHref("list")}>Browse the work in List view</Link>.
          </p>
        )}
      </div>

      <h1 className="gallery-masthead" ref={masthead} aria-label="Eric Daniel">
        <svg viewBox="0 0 1000 122" aria-hidden="true">
          <text x="5" y="115" textLength="990" lengthAdjust="spacingAndGlyphs">ERIC DANIEL</text>
        </svg>
      </h1>

      <div className="gallery-dock">
        <nav className="gallery-timeline" aria-label="Project timeline, 1998 to 2026">
          {!showIntro && current && activeYear !== undefined && (
            <Link
              className="gallery-project-label"
              href={projectHref(current.slug)}
              style={{ "--marker": `${timelineMarker(activeYear)}%` } as CSSProperties}
              prefetch={false}
            >
              {current.name}
            </Link>
          )}
          {TIMELINE_YEARS.map((year) => {
            const group = projectsByYear.get(year);
            const index = group?.indexOf(active) ?? -1;
            const next = group ? group[(index + 1) % group.length] : undefined;
            const label = String(year).slice(-2);
            return (
              <span key={year} className="timeline-year" data-year={year}>
                {next === undefined ? (
                  <span>{label}</span>
                ) : (
                  <button
                    type="button"
                    aria-current={year === activeYear ? "true" : undefined}
                    aria-label={`${year}: ${projects[next].name}${!projects[next].year ? " (placeholder year)" : ""}`}
                    onClick={() => jump(next)}
                  >
                    {label}
                  </button>
                )}
              </span>
            );
          })}
        </nav>
        <div inert={showIntro}>{navigation}</div>
      </div>
    </div>
  );
}
