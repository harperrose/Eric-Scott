"use client";

import { useEffect, useRef, useState } from "react";
import type { HomeProject } from "@/lib/projects";
import { centerIndex } from "@/lib/year-mark";

type View = "image" | "list" | "contact";

type Slide = HomeProject["slides"][number] & { name: string };

export function Portfolio({
  initialView = "image",
  projects,
}: {
  initialView?: View;
  projects: HomeProject[];
}) {
  const [view, setView] = useState<View>(initialView);
  const [selected, setSelected] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState(0);

  const slides: Slide[] = projects.flatMap((project) =>
    project.slides.map((slide) => ({ ...slide, name: project.name })),
  );

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root || view !== "image") {
      return;
    }
    const update = () => {
      const rows = [...root.querySelectorAll<HTMLElement>("[data-row]")];
      const viewportMid = root.getBoundingClientRect().top + root.clientHeight / 2;
      const mids = rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      setCenter(centerIndex(mids, viewportMid));
    };
    update();
    root.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      root.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [view, slides.length]);

  function choose(next: View) {
    setView(next);
    const query = next === "image" ? "/" : `/?view=${next}`;
    window.history.replaceState(null, "", query);
  }

  return (
    <main className="frame">
      <header className="bar">
        <div className="switch" role="group" aria-label="View">
          <button
            type="button"
            aria-pressed={view === "image"}
            onClick={() => choose("image")}
          >
            Image
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => choose("list")}
          >
            List
          </button>
        </div>
        <button type="button" className="brand" onClick={() => choose("image")}>
          Eric Daniel
        </button>
        <button
          type="button"
          className="contact"
          aria-pressed={view === "contact"}
          onClick={() => choose("contact")}
        >
          Contact
        </button>
      </header>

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
                <p className="stage-year meta">{slide.year}</p>
                <div className="image-frame">
                  {slide.image ? (
                    <img src={slide.image} alt={focused ? slide.alt || slide.name : ""} />
                  ) : (
                    <div className="image-empty" />
                  )}
                </div>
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
              <button
                type="button"
                data-active={selected === index ? "true" : "false"}
                onMouseEnter={() => setSelected(index)}
                onFocus={() => setSelected(index)}
                onClick={() => setSelected(index)}
              >
                <span className="work-year">{project.year}</span>
                <span className="work-name">{project.name}</span>
              </button>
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
