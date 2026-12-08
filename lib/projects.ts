import type { Butter as ButterTypes } from "buttercms";
import { getButterClient } from "./buttercms";
import { PROJECT_CATALOG } from "./project-catalog";

/**
 * Portfolio projects are their own category, separate from blog posts.
 * The site ships a local catalog (name, description, hero, gallery).
 * ButterCMS pages of type `project` are merged in when that page type exists.
 *
 * Suggested dashboard fields, mapped onto name and description:
 * - title — short text (used as the name)
 * - hero_image — media
 * - overview — long text (used as the description)
 * - body — WYSIWYG
 * - gallery — repeater with an image media field (caption optional)
 * - related_projects — one-to-many reference to other Project pages
 */
export const PROJECT_PAGE_TYPE = "project";

export class ProjectCatalogError extends Error {
  readonly code: "missing-type";

  constructor(message: string) {
    super(message);
    this.name = "ProjectCatalogError";
    this.code = "missing-type";
  }
}

export interface MediaAsset {
  url: string;
  alt: string;
}

export interface GalleryImage extends MediaAsset {
  caption: string;
}

export interface RelatedProject {
  slug: string;
  name: string;
  description: string;
  hero: MediaAsset | null;
}

export interface PortfolioProject {
  slug: string;
  name: string;
  description: string;
  hero: MediaAsset | null;
  gallery: GalleryImage[];
  body: string;
  related: RelatedProject[];
}

type ProjectFields = Record<string, unknown>;
type ProjectPage = ButterTypes.Page<ProjectFields>;

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function asText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function plainText(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function asMedia(value: unknown): MediaAsset | null {
  if (typeof value === "string" && isHttpUrl(value)) {
    return { url: value, alt: "" };
  }
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as Record<string, unknown>;
  const url = asText(record.url);
  if (!isHttpUrl(url)) {
    return null;
  }
  return { url, alt: asText(record.alt) };
}

function firstField(fields: ProjectFields, keys: string[]) {
  for (const key of keys) {
    const value = asText(fields[key]);
    if (value) {
      return value;
    }
  }
  return "";
}

function firstValue(fields: ProjectFields, keys: string[]) {
  for (const key of keys) {
    if (fields[key] != null) {
      return fields[key];
    }
  }
  return undefined;
}

export function asGallery(value: unknown): GalleryImage[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const images: GalleryImage[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") {
      const media = asMedia(item);
      if (media) {
        images.push({ ...media, caption: "" });
      }
      continue;
    }
    const record = item as Record<string, unknown>;
    const media =
      asMedia(record.image) ??
      asMedia(record.media) ??
      asMedia(record.photo) ??
      asMedia(record.url);
    if (!media) {
      continue;
    }
    const caption = asText(record.caption);
    images.push({
      url: media.url,
      alt: media.alt || asText(record.alt_text) || caption,
      caption,
    });
  }
  return images;
}

function slugFromReference(value: string) {
  const match = value.match(/\/pages\/[^/]+\/([^/?#]+)\/?$/);
  if (match?.[1]) {
    return decodeURIComponent(match[1]);
  }
  if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value)) {
    return value;
  }
  return null;
}

function asRelatedItem(value: unknown): RelatedProject | null {
  if (typeof value === "string") {
    const slug = slugFromReference(value);
    return slug ? { slug, name: slug, description: "", hero: null } : null;
  }
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as Record<string, unknown>;
  const slug = asText(record.slug);
  if (!slug) {
    return null;
  }
  const fields =
    record.fields && typeof record.fields === "object"
      ? (record.fields as ProjectFields)
      : record;
  return {
    slug,
    name: firstField(fields, ["title", "name"]) || asText(record.name) || slug,
    description: plainText(
      firstField(fields, ["overview", "overview_text", "description", "summary"]),
    ),
    hero: asMedia(fields.hero_image),
  };
}

export function asRelated(value: unknown, currentSlug?: string): RelatedProject[] {
  const items = Array.isArray(value) ? value : value ? [value] : [];
  const related: RelatedProject[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const project = asRelatedItem(item);
    if (!project || project.slug === currentSlug || seen.has(project.slug)) {
      continue;
    }
    seen.add(project.slug);
    related.push(project);
  }
  return related;
}

export function normalizeProject(page: ProjectPage): PortfolioProject {
  const fields = page.fields ?? {};
  const overview = firstField(fields, [
    "overview",
    "overview_text",
    "description",
    "summary",
  ]);
  const body = firstField(fields, ["body", "body_text"]);
  return {
    slug: page.slug,
    name: firstField(fields, ["title", "name"]) || page.name,
    description: plainText(overview) || plainText(body),
    body: overview ? body : "",
    hero: asMedia(firstValue(fields, ["hero_image", "hero"])),
    gallery: asGallery(firstValue(fields, ["gallery", "image_gallery", "images"])),
    related: asRelated(
      firstValue(fields, ["related_projects", "related_project", "related"]),
      page.slug,
    ),
  };
}

function isMissingType(error: unknown) {
  return error instanceof Error && /page type not found/i.test(error.message);
}

export async function getProjects(): Promise<PortfolioProject[]> {
  const butter = getButterClient();
  try {
    const response = await butter.page.list<ProjectFields>(PROJECT_PAGE_TYPE, {
      page: 1,
      page_size: 24,
      order: "-published",
      levels: 2,
      alt_media_text: 1,
    });
    if (!response.data?.data) {
      throw new Error("Failed to load portfolio projects from ButterCMS.");
    }
    return mergeProjects(response.data.data.map(normalizeProject));
  } catch (error) {
    if (isMissingType(error)) {
      return PROJECT_CATALOG;
    }
    throw error;
  }
}

function mergeProjects(remote: PortfolioProject[]): PortfolioProject[] {
  const slugs = new Set(remote.map((project) => project.slug));
  return [...remote, ...PROJECT_CATALOG.filter((project) => !slugs.has(project.slug))];
}

export async function getProject(slug: string): Promise<PortfolioProject | null> {
  const local = PROJECT_CATALOG.find((project) => project.slug === slug);
  if (local) {
    return local;
  }
  const butter = getButterClient();
  try {
    const response = await butter.page.retrieve<ProjectFields>(
      PROJECT_PAGE_TYPE,
      slug,
      { levels: 2, alt_media_text: 1 },
    );
    if (!response.data?.data) {
      return null;
    }
    return normalizeProject(response.data.data);
  } catch (error) {
    if (isMissingType(error)) {
      throw missingProjectType();
    }
    if (error instanceof Error && /page not found/i.test(error.message)) {
      if (await projectTypeIsMissing(butter)) {
        throw missingProjectType();
      }
      return null;
    }
    throw error;
  }
}

function missingProjectType() {
  return new ProjectCatalogError(
    "ButterCMS has no Project page type yet. Create one named Project with title, hero image, overview, body, gallery, and related projects.",
  );
}

async function projectTypeIsMissing(butter: ReturnType<typeof getButterClient>) {
  try {
    await butter.page.list(PROJECT_PAGE_TYPE, { page_size: 1 });
    return false;
  } catch (error) {
    return isMissingType(error);
  }
}
