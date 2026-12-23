"use client";

import Link from "next/link";

export type PortfolioView = "image" | "list" | "about" | "contact";
export const imageSizes = ["Big", "Medium", "Small"] as const;
export type ImageSize = typeof imageSizes[number];

export function portfolioHref(view: PortfolioView, size?: ImageSize) {
  if (view === "about") return "/about";
  if (view !== "image") return `/?view=${view}`;
  return size && size !== "Big" ? `/?size=${size.toLowerCase()}` : "/";
}

export function PortfolioNav({
  view,
  size,
  onNavigate,
  showImageSizes = true,
}: {
  view?: PortfolioView;
  size?: ImageSize;
  onNavigate?: (view: PortfolioView, size?: ImageSize) => void;
  showImageSizes?: boolean;
}) {
  function navigate(target: PortfolioView, nextSize?: ImageSize) {
    if (!onNavigate || target === "about") return undefined;
    return (event: { preventDefault: () => void }) => {
      event.preventDefault();
      onNavigate(target, nextSize);
    };
  }

  return (
    <nav className="home-nav" aria-label="Portfolio navigation">
      <Link
        className="home-brand"
        href={portfolioHref("image", size)}
        onNavigate={navigate("image")}
      >
        Eric Daniel
      </Link>
      <div className="home-nav-links">
        {showImageSizes && (
          <div className="gallery-sizes" role="group" aria-label="Image size">
            {imageSizes.map((option) => (
              <Link
                key={option}
                href={portfolioHref("image", option)}
                aria-current={view === "image" && size === option ? "true" : undefined}
                onNavigate={navigate("image", option)}
              >
                {option}
              </Link>
            ))}
          </div>
        )}
        {(["about", "contact"] as const).map((target) => (
          <Link
            key={target}
            href={portfolioHref(target)}
            aria-current={view === target ? "page" : undefined}
            onNavigate={navigate(target)}
          >
            {target === "contact" ? <>Contact <span aria-hidden="true">→</span></> : "About"}
          </Link>
        ))}
      </div>
    </nav>
  );
}
