import type { Butter as ButterTypes } from "buttercms";
import { getButterClient } from "./buttercms";

/**
 * Portfolio projects are ButterCMS pages of type `project`.
 *
 * Create that page type in the dashboard (the Write API cannot create schemas)
 * with these fields:
 * - title — short text
 * - hero_image — media
 * - overview — long text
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
  title: string;
  overview: string;
  hero: MediaAsset | null;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  overview: string;
  body: string;
  hero: MediaAsset | null;
  gallery: GalleryImage[];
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
    return slug ? { slug, title: slug, overview: "", hero: null } : null;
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
    title: firstField(fields, ["title"]) || asText(record.name) || slug,
    overview: plainText(firstField(fields, ["overview", "overview_text", "summary"])),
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
  const overview = firstField(fields, ["overview", "overview_text", "summary"]);
  const body = firstField(fields, ["body", "body_text"]);
  return {
    slug: page.slug,
    title: firstField(fields, ["title"]) || page.name,
    overview,
    body,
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
    return response.data.data.map(normalizeProject);
  } catch (error) {
    if (isMissingType(error)) {
      throw missingProjectType();
    }
    throw error;
  }
}

export async function getProject(slug: string): Promise<PortfolioProject | null> {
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
