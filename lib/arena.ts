const API_ROOT = "https://api.are.na/v3";

export class ArenaError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ArenaError";
    this.status = status;
  }
}

export interface MarkdownContent {
  markdown: string;
  html: string;
  plain: string;
}

export interface ImageVersion {
  src: string;
}

export interface ArenaImage {
  alt_text: string | null;
  src: string;
  width?: number | null;
  height?: number | null;
  large?: ImageVersion;
  medium?: ImageVersion;
}

export interface ArenaUser {
  name?: string;
  slug?: string;
}

export interface ArenaSource {
  url?: string;
  title?: string | null;
}

export interface ArenaContent {
  id: number;
  type: string;
  slug?: string | null;
  title: string | null;
  description: MarkdownContent | null;
  content?: MarkdownContent | null;
  image?: ArenaImage | null;
  source?: ArenaSource | null;
  owner?: { slug?: string };
  attachment?: { url: string; filename?: string | null } | null;
  embed?: {
    url?: string | null;
    title?: string | null;
    source_url?: string | null;
    thumbnail_url?: string | null;
  } | null;
  created_at: string;
  user?: ArenaUser | null;
}

export interface ArenaChannel {
  id: number;
  slug: string;
  title: string;
  description: MarkdownContent | null;
  owner?: { name?: string; slug?: string };
}

export interface ArenaList<T> {
  data: T[];
  meta: {
    current_page: number;
    next_page?: number | null;
    total_count: number;
    has_more_pages: boolean;
  };
}

export interface LandingChannel {
  slug: string;
  name: string;
  descriptionHtml: string;
  blocks: ArenaContent[];
}

export interface ArenaPost {
  id: number;
  title: string;
  summary: string;
  image: string | null;
  imageAlt: string;
  author: string;
  published: string;
  url: string | null;
}

function token() {
  // Production exports are public artifacts; only use credentials in local development.
  if (process.env.NODE_ENV === "production") return null;
  const value = process.env.ARENA_ACCESS_TOKEN?.trim();
  if (!value || value === "your_access_token") {
    return null;
  }
  return value;
}

export function landingChannelSlug() {
  return process.env.ARENA_LANDING_CHANNEL?.trim() || "about-are-na";
}

export function postsChannelSlug() {
  return process.env.ARENA_POSTS_CHANNEL?.trim() || "are-na-blog";
}

export async function arenaGet<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const accessToken = token();
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const request = () => fetch(`${API_ROOT}${path}`, {
    headers,
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(15_000),
  });
  let response = await request();

  // Public portfolio builds can briefly hit Are.na's anonymous request limit.
  if (process.env.NODE_ENV === "production" && response.status === 429) {
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    const retryAfter = response.headers.get("retry-after");
    const seconds = Number(retryAfter);
    const delay = retryAfter && Number.isFinite(seconds)
      ? seconds * 1000
      : reset > Date.now() ? reset - Date.now() : 5000;
    if (delay <= 60_000) {
      await response.body?.cancel();
      await new Promise((resolve) => setTimeout(resolve, Math.max(delay, 0) + 1000));
      response = await request();
    }
  }

  if (!response.ok) {
    let message = `Are.na returned ${response.status}.`;
    try {
      const body = (await response.json()) as {
        error?: string;
        details?: { message?: string };
      };
      const detail = body.details?.message || body.error;
      if (typeof detail === "string" && detail) {
        message = detail;
      }
    } catch {
      // The status line is enough when the body is not JSON.
    }
    throw new ArenaError(message, response.status);
  }

  return (await response.json()) as T;
}

export function getChannel(slug: string) {
  return arenaGet<ArenaChannel>(`/channels/${encodeURIComponent(slug)}`);
}

export function getChannelContents(
  slug: string,
  options: { per?: number; sort?: string; page?: number } = {},
) {
  const params = new URLSearchParams();
  params.set("per", String(options.per ?? 24));
  params.set("sort", options.sort ?? "position_asc");
  if (options.page) {
    params.set("page", String(options.page));
  }
  return arenaGet<ArenaList<ArenaContent>>(
    `/channels/${encodeURIComponent(slug)}/contents?${params.toString()}`,
  );
}

export function getUserContents(user: string, page: number, type?: "Channel") {
  const query = new URLSearchParams({ per: "100", page: String(page) });
  if (type) query.set("type", type);
  return arenaGet<ArenaList<ArenaContent>>(
    `/users/${encodeURIComponent(user)}/contents?${query}`,
  );
}

export async function collectContents(
  loadPage: (page: number) => Promise<ArenaList<ArenaContent>>,
) {
  const items = new Map<string, ArenaContent>();
  let page = 1;
  for (;;) {
    const { data, meta } = await loadPage(page);
    for (const item of data) items.set(`${item.type}:${item.id}`, item);
    if (!meta.has_more_pages) break;
    const next = meta.next_page ?? page + 1;
    if (next <= page || data.length === 0) break;
    page = next;
  }
  return [...items.values()];
}

export function imageUrl(
  block: { image?: ArenaImage | null },
  size: "large" | "medium" = "large",
) {
  const image = block.image;
  if (!image) {
    return null;
  }
  const candidate = image[size]?.src || image.src;
  if (!candidate) {
    return null;
  }
  try {
    const url = new URL(candidate);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function safeUrl(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function plainText(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function markdownHtml(value: MarkdownContent | null | undefined) {
  const html = value?.html?.trim() ?? "";
  return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
}

function summaryText(block: ArenaContent) {
  const plain = block.description?.plain || block.content?.plain || "";
  return plainText(plain);
}

export async function getLandingPage(): Promise<LandingChannel> {
  const slug = landingChannelSlug();
  try {
    const [channel, contents] = await Promise.all([
      getChannel(slug),
      getChannelContents(slug, { per: 12, sort: "position_asc" }),
    ]);
    return {
      slug: channel.slug,
      name: channel.title,
      descriptionHtml: markdownHtml(channel.description),
      blocks: contents.data,
    };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      throw new ArenaError(`Are.na channel “${slug}” was not found.`, 404);
    }
    throw error;
  }
}

export async function getLatestPosts() {
  const slug = postsChannelSlug();
  try {
    const contents = await getChannelContents(slug, {
      per: 12,
      sort: "created_at_desc",
    });
    const posts = contents.data
      .filter((block) => block.type !== "Channel")
      .map(toPost);
    return { posts };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      throw new ArenaError(`Are.na channel “${slug}” was not found.`, 404);
    }
    throw error;
  }
}

function toPost(block: ArenaContent): ArenaPost {
  const summary = summaryText(block);
  return {
    id: block.id,
    title: block.title?.trim() || "Untitled",
    summary: summary.length > 280 ? `${summary.slice(0, 277)}…` : summary,
    image: imageUrl(block),
    imageAlt: block.image?.alt_text || block.title || "",
    author: block.user?.name?.trim() || "Are.na",
    published: block.created_at,
    url: safeUrl(block.source?.url) || `https://www.are.na/block/${block.id}`,
  };
}

export function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong while loading content from Are.na.";
}
