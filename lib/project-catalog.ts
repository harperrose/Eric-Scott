import type { GalleryImage, MediaAsset, PortfolioProject } from "./projects";

function photo(file: string, alt: string, caption = ""): GalleryImage {
  return { url: `/images/projects/${file}`, alt, caption };
}

function hero(file: string, alt: string): MediaAsset {
  return { url: `/images/projects/${file}`, alt };
}

/**
 * Project pages are a site category of their own, separate from blog posts.
 * Each entry has a name, a description, a hero image, and a gallery.
 * Pages published in ButterCMS under the `project` page type are merged in
 * beside these when that page type exists.
 */
export const PROJECT_CATALOG: PortfolioProject[] = [
  {
    slug: "cedar-porch",
    name: "Cedar porch",
    description:
      "A covered porch in weathered cedar, set above a sloped yard so the evening light sits on the boards.",
    hero: hero(
      "cedar-porch-hero.jpg",
      "Weathered cedar porch with a bench, railing, and trees beyond",
    ),
    gallery: [
      photo(
        "cedar-porch-gallery-1.jpg",
        "Cedar porch floorboards and a square post",
        "Floorboards and a square post",
      ),
      photo(
        "cedar-porch-gallery-2.jpg",
        "Wooden bench against the porch railing",
        "Bench along the railing",
      ),
      photo(
        "cedar-porch-gallery-3.jpg",
        "Exposed rafters under the porch roof",
        "Rafters under the roof",
      ),
    ],
    body: "",
    related: [],
  },
  {
    slug: "shop-bench",
    name: "Shop bench",
    description:
      "A maple bench built for a home workshop, with a vise at one end and drawers under the top.",
    hero: hero(
      "shop-bench-hero.jpg",
      "Maple workbench in a workshop with tools on a pegboard",
    ),
    gallery: [
      photo(
        "shop-bench-gallery-1.jpg",
        "Close view of a vise and hand planes on the bench",
        "Vise and hand planes",
      ),
      photo(
        "shop-bench-gallery-2.jpg",
        "Maple drawers with dark pulls under the bench",
        "Drawers under the top",
      ),
      photo(
        "shop-bench-gallery-3.jpg",
        "Chisels and squares hanging on a wooden pegboard",
        "Tools on the pegboard",
      ),
    ],
    body: "",
    related: [],
  },
  {
    slug: "garden-path",
    name: "Garden path",
    description:
      "A brick and gravel path through a small backyard, edged in timber and finished with a wooden gate.",
    hero: hero(
      "garden-path-hero.jpg",
      "Brick and gravel garden path leading to a timber gate",
    ),
    gallery: [
      photo(
        "garden-path-gallery-1.jpg",
        "Brick pavers set in gravel beside timber edging",
        "Pavers and timber edging",
      ),
      photo(
        "garden-path-gallery-2.jpg",
        "A timber garden gate at the end of the path",
        "The gate at the end of the path",
      ),
      photo(
        "garden-path-gallery-3.jpg",
        "Gravel path between leafy shrubs in dappled light",
        "The path between the shrubs",
      ),
    ],
    body: "",
    related: [],
  },
];
