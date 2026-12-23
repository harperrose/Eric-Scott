"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PortfolioNav } from "@/components/portfolio-nav";

const MAX_TRANSITION_DISTANCE = 160;

export function ProjectFrame({ name, children }: { name: string; children: ReactNode }) {
  const frame = useRef<HTMLElement>(null);
  const content = useRef<HTMLElement>(null);
  const masthead = useRef<HTMLElement>(null);
  const dock = useRef<HTMLElement>(null);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const root = frame.current;
    const scroller = content.current;
    const title = masthead.current;
    const footer = dock.current;
    if (!root || !scroller || !title || !footer) return;

    let distance = 1;
    const sync = () => {
      const top = Math.max(0, scroller.scrollTop);
      root.style.setProperty("--project-progress", String(Math.min(1, top / distance)));
      setAtTop(top === 0);
    };
    const measure = () => {
      distance = Math.min(MAX_TRANSITION_DISTANCE, Math.max(56, title.offsetHeight));
      root.style.setProperty("--project-distance", `${distance}px`);
      root.style.setProperty("--project-dock-height", `${footer.offsetHeight}px`);
      sync();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(title);
    resize.observe(footer);
    scroller.addEventListener("scroll", sync, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      scroller.removeEventListener("scroll", sync);
    };
  }, []);

  // Fit long channel names without compressing individual glyphs.
  const titleSize = `${175 / Math.max(1, Array.from(name.toUpperCase()).length)}vw`;

  return (
    <main className="project-page" ref={frame} data-at-top={atTop}>
      <article className="project-content" ref={content} tabIndex={0} aria-labelledby="project-title">
        <div className="project-story">
          <header className="project-masthead" ref={masthead}>
            <h1 id="project-title" className="project-title" style={{ "--project-title-size": titleSize } as CSSProperties}>
              {name}
            </h1>
          </header>
          {children}
        </div>
      </article>
      <footer className="project-nav" ref={dock} inert={atTop}>
        <PortfolioNav showImageSizes={false} />
      </footer>
    </main>
  );
}
