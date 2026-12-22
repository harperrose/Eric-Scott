import Link from "next/link";
import { portfolioHref, type PortfolioView } from "@/components/portfolio-nav";
import { imageSizes, type ImageSize } from "@/components/project-gallery";

export function HomeNav({
  view,
  size,
  onView,
  onSize,
}: {
  view: PortfolioView;
  size: ImageSize;
  onView: (view: PortfolioView) => void;
  onSize: (size: ImageSize) => void;
}) {
  return (
    <nav className="home-nav" aria-label="Portfolio views">
      <Link
        className="home-brand"
        href={portfolioHref("image")}
        onNavigate={(event) => {
          event.preventDefault();
          onView("image");
        }}
      >
        Eric Daniel
      </Link>
      <div className="home-nav-links">
        <div className="gallery-sizes" role="group" aria-label="Image size">
          {imageSizes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === "image" && size === option}
              onClick={() => {
                onSize(option);
                if (view !== "image") onView("image");
              }}
            >
              {option}
            </button>
          ))}
        </div>
        {(["list", "about", "contact"] as const).map((target) => (
          <Link
            key={target}
            href={portfolioHref(target)}
            aria-current={view === target ? "page" : undefined}
            onNavigate={(event) => {
              event.preventDefault();
              onView(target);
            }}
          >
            {target === "contact" ? <>Contact <span aria-hidden="true">→</span></> : target === "list" ? "List" : "About"}
          </Link>
        ))}
      </div>
    </nav>
  );
}
