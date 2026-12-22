import {
  ArenaError,
  collectContents,
  getChannel,
  getChannelContents,
  getUserContents,
  imageUrl,
  plainText,
  type ArenaChannel,
  type ArenaContent,
} from "./arena";
import { markedYear } from "./year-mark";

/**
 * A project page is an Are.na channel.
 * The default source is Eric Daniel's account. Set ARENA_PROJECTS_CHANNEL or
 * ARENA_PROJECT_CHANNELS to use a curated set of projects instead.
 */
const DEFAULT_ARENA_USER = "eric-daniel";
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
  year: string;
  description: string;
  hero: MediaAsset | null;
  gallery: GalleryImage[];
  body: string;
  related: RelatedProject[];
}

export interface HomeProject {
  slug: string;
  name: string;
  year: string;
  cover: MediaAsset | null;
}

export interface HomeWork {
  id: string;
  blockId: number;
  name: string;
  year: string;
  categories: string[];
}

export interface AccountWork {
  items: HomeWork[];
}

export interface ChannelProject {
  name: string;
  year: string;
  description: string;
  blocks: ArenaContent[];
  subcategories: ProjectSubcategory[];
}

export interface ProjectSubcategory {
  slug: string;
  name: string;
  blockIds: number[];
}

function displayName(title: string) {
  const stripped = title.replace(/^Eric Daniel:\s*/i, "").trim();
  return stripped || title;
}

function accountUser() {
  return process.env.ARENA_USER?.trim() || DEFAULT_ARENA_USER;
}

type ChannelItem = ArenaContent & { slug: string };

function isChannel(item: ArenaContent): item is ChannelItem {
  return item.type === "Channel" && !!item.slug;
}

async function accountChannels(user: string) {
  const contents = await collectContents((page) => getUserContents(user, page, "Channel"));
  return contents.filter(isChannel);
}

async function configuredProjectSlugs() {
  const index = process.env.ARENA_PROJECTS_CHANNEL?.trim();
  if (index) {
    const contents = await collectContents((page) =>
      getChannelContents(index, { per: 100, sort: "position_asc", page }),
    );
    const nested = contents.filter(isChannel).map((item) => item.slug);
    return nested.length > 0 ? nested : [index];
  }

  const slugs = (process.env.ARENA_PROJECT_CHANNELS ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean);
  return slugs.length ? [...new Set(slugs)] : null;
}

async function projectChannels() {
  const slugs = await configuredProjectSlugs();
  return slugs
    ? slugs.map((slug) => ({ slug, title: null }))
    : accountChannels(accountUser());
}

export async function projectChannelSlugs() {
  return (await projectChannels()).map(({ slug }) => slug);
}

function homeProject(channel: ChannelItem | ArenaChannel, blocks: ArenaContent[]): HomeProject {
  // Use the first actual Image block in the same order as the project page.
  const firstImage = blocks.find((block) => block.type === "Image" && imageUrl(block));
  const url = firstImage && imageUrl(firstImage);
  const name = displayName(channel.title || channel.slug);
  return {
    slug: channel.slug,
    name,
    year: markedYear(channel.description?.plain ?? "").year ||
      markedYear(firstImage?.description?.plain ?? "").year,
    cover: url ? { url, alt: firstImage?.image?.alt_text || name } : null,
  };
}

async function loadHomeProject(slug: string): Promise<HomeProject> {
  try {
    const [channel, blocks] = await Promise.all([getChannel(slug), getProjectBlocks(slug)]);
    return homeProject(channel, blocks);
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      throw new ArenaError(`Are.na channel “${slug}” was not found.`, 404);
    }
    throw error;
  }
}

interface HomePortfolio {
  projects: HomeProject[];
  work?: AccountWork;
}

export async function getHomePortfolio(): Promise<HomePortfolio> {
  const slugs = await configuredProjectSlugs();
  if (slugs) {
    const projects = await Promise.all(slugs.map(loadHomeProject));
    return {
      projects: projects.sort((a, b) => (Number(a.year) || Infinity) - (Number(b.year) || Infinity)),
    };
  }
  return getAccountPortfolio(accountUser());
}

function getProjectBlocks(slug: string) {
  return collectContents((page) =>
    getChannelContents(slug, { per: 100, sort: "position_desc", page }),
  );
}

async function getAccountPortfolio(user: string): Promise<HomePortfolio> {
  const [blocks, channels] = await Promise.all([
    collectContents((page) => getUserContents(user, page)),
    accountChannels(user),
  ]);
  const channelContents = await Promise.all(channels.map(({ slug }) => getProjectBlocks(slug)));
  const membership = new Map<number, string[]>();

  channels.forEach(({ slug }, index) => {
    for (const block of channelContents[index]) {
      if (block.type === "Channel") continue;
      const categories = membership.get(block.id) ?? [];
      categories.push(slug);
      membership.set(block.id, categories);
    }
  });

  return {
    projects: channels.map((channel, index) => homeProject(channel, channelContents[index])),
    work: {
      items: blocks.filter((block) => block.type !== "Channel").map((block) => {
        const text = plainText(block.content?.plain ?? "");
        const name = block.title?.trim() || block.attachment?.filename || text.slice(0, 100) || `Untitled ${block.type.toLowerCase()}`;
        return {
          id: `block-${block.id}`,
          blockId: block.id,
          name,
          year: markedYear(block.description?.plain ?? "").year,
          categories: membership.get(block.id) ?? [],
        };
      }),
    },
  };
}

async function getProjectSubcategories(
  blocks: ArenaContent[],
  otherChannels: { slug: string; title: string | null }[],
): Promise<ProjectSubcategory[]> {
  const projectIds = new Set(blocks.filter((block) => block.type !== "Channel").map(({ id }) => id));
  if (!projectIds.size) return [];

  const shared = await Promise.all(otherChannels.map(async ({ slug, title }) => {
    try {
      const contents = await getProjectBlocks(slug);
      const blockIds = contents
        .filter((block) => block.type !== "Channel" && projectIds.has(block.id))
        .map(({ id }) => id);
      if (!blockIds.length) return [];
      const name = title || (await getChannel(slug)).title;
      return [{ slug, name: displayName(name), blockIds }];
    } catch (error) {
      // Another channel can disappear between discovery and the contents fetch.
      if (error instanceof ArenaError && error.status === 404) return [];
      throw error;
    }
  }));
  return shared.flat();
}

export async function getProject(slug: string): Promise<ChannelProject | null> {
  const channels = await projectChannels();
  if (!channels.some((channel) => channel.slug === slug)) {
    return null;
  }

  try {
    const [channel, blocks] = await Promise.all([getChannel(slug), getProjectBlocks(slug)]);
    const description = markedYear(channel.description?.plain ?? "", { preserveLineBreaks: true });
    const firstImage = blocks.find((block) => imageUrl(block));
    return {
      name: displayName(channel.title),
      year: description.year || markedYear(firstImage?.description?.plain ?? "").year,
      description: description.text,
      blocks,
      subcategories: await getProjectSubcategories(blocks, channels.filter((other) => other.slug !== slug)),
    };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export { plainText };
