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

export async function getLatestPosts() {
  const butter = getButterClient();
  const resp = await butter.post.list();

  if (!resp.data?.data) {
    throw new Error("Failed to load blog posts from ButterCMS.");
  }

  return {
    posts: resp.data.data,
    meta: resp.data.meta ?? null,
  };
}

/** Single page slug passed to `page.retrieve('*', 'landing-page')`. */
export const LANDING_PAGE_SLUG = "landing-page";

export async function getLandingPage(): Promise<ButterPage> {
  const butter = getButterClient();
  const page = await butter.page.retrieve<LandingPageFields>(
    "*",
    LANDING_PAGE_SLUG,
  );

  if (!page.data?.data) {
    throw new Error("Failed to load the landing page from ButterCMS.");
  }

  return page.data.data;
}

export function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message.replace(/^\[detail\]:\s*/, "");
  }
  return "Something went wrong while loading content from ButterCMS.";
}
