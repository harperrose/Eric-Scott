import Butter, { type Butter as ButterTypes } from "buttercms";

/**
 * Official ButterCMS JavaScript client.
 * The read token stays server-side in BUTTER_CMS_API_TOKEN.
 */
let client: ReturnType<typeof Butter> | undefined;

export function getButterClient() {
  if (client) {
    return client;
  }

  const apiToken = process.env.BUTTER_CMS_API_TOKEN;
  if (!apiToken) {
    throw new Error(
      "BUTTER_CMS_API_TOKEN is not set. Add it to .env (see .env.example).",
    );
  }

  client = Butter(apiToken);
  return client;
}

export interface SeoFields {
  title?: string;
  description?: string;
}

export interface HeroFields {
  headline?: string;
  subheadline?: string;
  image?: string;
  button_label?: string;
  button_url?: string;
  scroll_anchor_id?: string;
}

export interface TwoColumnFields extends HeroFields {
  image_position?: string;
}

export interface FeatureItem {
  headline?: string;
  description?: string;
  icon?: string;
}

export interface FeaturesFields {
  headline?: string;
  subheadline?: string;
  scroll_anchor_id?: string;
  features?: FeatureItem[];
}

export interface TestimonialItem {
  quote?: string;
  name?: string;
  title?: string;
}

export interface TestimonialsFields {
  headline?: string;
  scroll_anchor_id?: string;
  testimonial?: TestimonialItem[];
}

export type PageComponent = {
  type: string;
  fields: Record<string, unknown>;
};

export interface LandingPageFields {
  headline?: string;
  subheadline?: string;
  hero_image?: string;
  body?: string | PageComponent[];
  seo?: SeoFields;
  seo_title?: string;
  call_to_action?: string;
  customer_logos?: Array<{ logo_image?: string }>;
}

export type ButterPage = ButterTypes.Page<LandingPageFields>;
export type ButterPost = ButterTypes.Post;

/** Slug requested for the example page. */
export const LANDING_PAGE_SLUG = "landing-page";

/** Page type on this Butter account (API slug uses a hyphen). */
const LANDING_PAGE_TYPE = "landing-page";

export async function getLatestPosts(pageSize = 10) {
  const butter = getButterClient();
  const response = await butter.post.list({
    page: 1,
    page_size: pageSize,
  });

  if (!response.data?.data) {
    throw new Error("Failed to load blog posts from ButterCMS.");
  }

  return {
    posts: response.data.data,
    meta: response.data.meta ?? null,
  };
}

/**
 * Load the landing page.
 *
 * Tries the requested slug `landing-page` first (single page, then the
 * `landing-page` page type). This account publishes that page type as
 * `landing-page-with-components`, so when the exact slug is missing we
 * retrieve the published page of the same type.
 */
export async function getLandingPage(): Promise<ButterPage> {
  const butter = getButterClient();
  const attempts: Array<[string, string]> = [
    ["*", LANDING_PAGE_SLUG],
    [LANDING_PAGE_TYPE, LANDING_PAGE_SLUG],
  ];

  let lastError: unknown;
  for (const [pageType, slug] of attempts) {
    try {
      const response = await butter.page.retrieve<LandingPageFields>(
        pageType,
        slug,
      );
      if (response.data?.data) {
        return response.data.data;
      }
    } catch (error) {
      lastError = error;
    }
  }

  const listed = await butter.page.list<LandingPageFields>(LANDING_PAGE_TYPE);
  const pages = listed.data?.data ?? [];
  const match =
    pages.find((page) => page.slug === LANDING_PAGE_SLUG) ??
    pages.find((page) => page.slug.startsWith(`${LANDING_PAGE_SLUG}-`)) ??
    pages[0];

  if (!match) {
    throw lastError instanceof Error
      ? lastError
      : new Error(`No ButterCMS page found for slug "${LANDING_PAGE_SLUG}".`);
  }

  const response = await butter.page.retrieve<LandingPageFields>(
    match.page_type || LANDING_PAGE_TYPE,
    match.slug,
  );

  if (!response.data?.data) {
    throw new Error(`Failed to load ButterCMS page "${match.slug}".`);
  }

  return response.data.data;
}

export function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message.replace(/^\[detail\]:\s*/, "");
  }
  return "Something went wrong while loading content from ButterCMS.";
}
