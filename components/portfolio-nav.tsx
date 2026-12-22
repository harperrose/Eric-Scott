import Link from "next/link";

export type PortfolioView = "image" | "list" | "about" | "contact";

export function portfolioHref(view: PortfolioView) {
  return view === "image" ? "/" : `/?view=${view}`;
}

export function PortfolioNav({
  view,
  onViewChange,
  className,
}: {
  view?: PortfolioView;
  onViewChange?: (view: PortfolioView) => void;
  className?: string;
}) {
  function navigate(target: PortfolioView) {
    if (!onViewChange) return undefined;
    return (event: { preventDefault: () => void }) => {
      event.preventDefault();
      onViewChange(target);
    };
  }

  return (
    <nav className={className ? `bar ${className}` : "bar"} aria-label="Portfolio views">
      <div className="switch" role="group" aria-label="View">
        <Link
          href={portfolioHref("image")}
          aria-current={view === "image" ? "page" : undefined}
          onNavigate={navigate("image")}
        >
          Image
        </Link>
        <Link
          href={portfolioHref("list")}
          aria-current={view === "list" ? "page" : undefined}
          onNavigate={navigate("list")}
        >
          List
        </Link>
      </div>
      <Link className="brand" href={portfolioHref("image")} onNavigate={navigate("image")}>
        Eric Daniel
      </Link>
      <Link
        className="contact"
        href={portfolioHref("contact")}
        aria-current={view === "contact" ? "page" : undefined}
        onNavigate={navigate("contact")}
      >
        Contact
      </Link>
    </nav>
  );
}
