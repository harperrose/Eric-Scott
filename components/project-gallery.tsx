"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { HomeProject } from "@/lib/projects";
import { PLACEHOLDER_YEAR } from "@/lib/year-mark";

export const imageSizes = ["Big", "Medium", "Small"] as const;
export type ImageSize = typeof imageSizes[number];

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
  const scroller = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [active, setActive] = useState(0);
  const [capacity, setCapacity] = useState(projects.length);
  const current = projects[active];
  const showIntro = !revealed && !!current;

  useEffect(() => {
    const strip = timeline.current;
    if (!strip) return;
    const update = () => setCapacity(Math.max(3, Math.floor(strip.clientWidth / 32)));
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    update();
    return () => observer.disconnect();
  }, []);

  const paged = projects.length > capacity;
  const pageSize = Math.max(1, paged ? capacity - 2 : capacity);
  const start = Math.floor(active / pageSize) * pageSize;
  const visible = projects.slice(start, start + pageSize);
  const offset = (active - start + 0.5 + Number(paged)) / (visible.length + 2 * Number(paged));

  function jump(index: number) {
    setRevealed(true);
    scroller.current?.scrollTo({ top: index * scroller.current.clientHeight });
  }

  return (
    <div className="project-gallery" data-size={size} data-intro={showIntro}>
      <div
        className="gallery-scroll"
        data-single={projects.length === 1}
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="Scroll through project images"
        onScroll={(event) => {
          const { scrollTop, clientHeight } = event.currentTarget;
          if (scrollTop > 0) setRevealed(true);
          if (clientHeight && projects.length) {
            setActive(Math.min(projects.length - 1, Math.max(0, Math.round(scrollTop / clientHeight))));
          }
        }}
      >
        {projects.map(({ slug, name, cover }, index) => cover && (
          <section key={slug} className="gallery-slide" aria-label={name}>
            <Link href={projectHref(slug)} aria-label={`Open ${name}`} prefetch={false}>
              <img src={cover.url} alt={cover.alt} loading={index > 1 ? "lazy" : undefined} />
            </Link>
          </section>
        ))}
        {!current && <p className="portfolio-empty">No project images yet. Use List to browse the work.</p>}
      </div>

      <h1 className="gallery-masthead" aria-label="Eric Daniel">
        <svg viewBox="0 0 1000 122" aria-hidden="true">
          <text x="5" y="115" textLength="990" lengthAdjust="spacingAndGlyphs">ERIC DANIEL</text>
        </svg>
      </h1>

      <div className="gallery-dock">
        <nav className="gallery-timeline" ref={timeline} aria-label="Project timeline">
          {!showIntro && current && (
            <Link
              className="gallery-project-label"
              href={projectHref(current.slug)}
              style={{ "--marker": `${offset * 100}%` } as CSSProperties}
              prefetch={false}
            >
              {current.name}
            </Link>
          )}
          {paged && (
            <button type="button" aria-label="Earlier projects" disabled={start === 0} onClick={() => jump(start - 1)}>
              ‹
            </button>
          )}
          {visible.map(({ slug, name, year }, index) => (
            <button
              key={slug}
              type="button"
              aria-current={start + index === active ? "true" : undefined}
              aria-label={`${name}, ${year || `${PLACEHOLDER_YEAR} (placeholder year)`}`}
              onClick={() => jump(start + index)}
            >
              <span>{(year || PLACEHOLDER_YEAR).slice(-2)}</span>
            </button>
          ))}
          {paged && (
            <button
              type="button"
              aria-label="Later projects"
              disabled={start + pageSize >= projects.length}
              onClick={() => jump(start + pageSize)}
            >
              ›
            </button>
          )}
        </nav>
        {!showIntro && navigation}
      </div>
    </div>
  );
}
