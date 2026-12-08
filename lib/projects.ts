import {
  ArenaError,
  getChannel,
  getChannelContents,
  imageUrl,
  plainText,
  type ArenaContent,
} from "./arena";
import { markedYear } from "./year-mark";

/**
 * A project page is an Are.na channel.
 * The channel title is the name, the channel description is the description,
 * the first image is the hero, and the remaining images are the gallery.
 *
 * Set ARENA_PROJECTS_CHANNEL to a channel whose contents are those project
 * channels, or ARENA_PROJECT_CHANNELS to a comma-separated list of slugs.
 * The first image in each channel, in the order Are.na shows it, is the hero.
 * A `{1992}` marker in the channel or block description is the year shown on the left.
 */
export const DEFAULT_PROJECT_CHANNELS = [
  "eric-daniel-misc",
  "eric-daniel-new-balance",
  "eric-daniel-sheetz",
] as const;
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
  slides: HomeSlide[];
}

export interface HomeSlide {
  id: string;
  year: string;
  caption: string;
  image: string | null;
  alt: string;
  width?: number;
  height?: number;
}

export interface HomeProject {
  slug: string;
  name: string;
  year: string;
  slides: HomeSlide[];
}

export interface ChannelProject {
  name: string;
  year: string;
  description: string;
  blocks: ArenaContent[];
}

function displayName(title: string) {
  const stripped = title.replace(/^Eric Daniel:\s*/i, "").trim();
  return stripped || title;
}

export async function projectChannelSlugs() {
  const index = process.env.ARENA_PROJECTS_CHANNEL?.trim();
  if (index) {
    const contents = await getChannelContents(index, {
      per: 24,
      sort: "position_asc",
    });
    const nested = contents.data
      .filter((item) => item.type === "Channel" && item.slug)
      .map((item) => item.slug as string);
    return nested.length > 0 ? nested : [index];
  }

  const configured = process.env.ARENA_PROJECT_CHANNELS?.trim();
  const raw =
    configured && configured.length > 0
      ? configured
      : DEFAULT_PROJECT_CHANNELS.join(",");
  return raw
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean);
}

function caption(block: ArenaContent) {
  const plain = plainText(block.description?.plain || "");
  if (plain) {
    return plain;
  }
  const title = block.title?.trim() || "";
  if (!title || /\.(jpe?g|png|gif|webp|svg)$/i.test(title)) {
    return "";
  }
  if (/^<a\s/i.test(title)) {
    return "";
  }
  return title;
}

function projectImages(blocks: ArenaContent[]) {
  return blocks.filter((block) => imageUrl(block));
}

async function loadProject(slug: string): Promise<PortfolioProject> {
  try {
    const [channel, contents] = await Promise.all([
      getChannel(slug),
      getChannelContents(slug, { per: 24, sort: "position_desc" }),
    ]);
    const images = projectImages(contents.data);
    const [heroBlock, ...galleryBlocks] = images;
    const heroUrl = heroBlock ? imageUrl(heroBlock) : null;
    const channelMarked = markedYear(plainText(channel.description?.plain || ""));
    const channelDescription = channelMarked.text;
    const slides = homeSlides(channel.slug, channelMarked, images);
    return {
      slug: channel.slug,
      name: displayName(channel.title),
      year: channelMarked.year || slides[0]?.year || "",
      description: channelDescription || (heroBlock ? caption(heroBlock) : ""),
      hero: heroUrl
        ? {
            url: heroUrl,
            alt: heroBlock?.image?.alt_text || channel.title,
          }
        : null,
      gallery: galleryBlocks.flatMap((block) => {
        const url = imageUrl(block);
        if (!url) {
          return [];
        }
        return [
          {
            url,
            alt: block.image?.alt_text || caption(block) || channel.title,
            caption: caption(block),
          },
        ];
      }),
      body: "",
      related: [],
      slides,
    };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      throw new ArenaError(`Are.na channel “${slug}” was not found.`, 404);
    }
    throw error;
  }
}

function homeSlides(
  slug: string,
  channelMarked: { year: string; text: string },
  images: ArenaContent[],
): HomeSlide[] {
  if (images.length === 0) {
    return [
      {
        id: slug,
        year: channelMarked.year,
        caption: channelMarked.text,
        image: null,
        alt: "",
      },
    ];
  }
  return images.flatMap((block) => {
    const url = imageUrl(block);
    if (!url) {
      return [];
    }
    const blockMarked = markedYear(plainText(block.description?.plain || ""));
    return [
      {
        id: `${slug}-${block.id}`,
        year: blockMarked.year || channelMarked.year,
        caption: blockMarked.text || channelMarked.text,
        image: url,
        alt: block.image?.alt_text || blockMarked.text || channelMarked.text,
        width: block.image?.width ?? undefined,
        height: block.image?.height ?? undefined,
      },
    ];
  });
}

export async function getHomeProjects(): Promise<HomeProject[]> {
  const projects = await getProjects();
  return [...projects].sort((a, b) => {
    const ay = Number(a.year) || Number.POSITIVE_INFINITY;
    const by = Number(b.year) || Number.POSITIVE_INFINITY;
    return ay - by;
  });
}

function asRelated(project: PortfolioProject): RelatedProject {
  return {
    slug: project.slug,
    name: project.name,
    description: plainText(project.description),
    hero: project.hero,
  };
}

export async function getProjects(): Promise<PortfolioProject[]> {
  const slugs = await projectChannelSlugs();
  const projects = await Promise.all(slugs.map((slug) => loadProject(slug)));
  return projects.map((project) => ({
    ...project,
    related: projects.filter((other) => other.slug !== project.slug).map(asRelated),
  }));
}

async function getProjectBlocks(slug: string): Promise<ArenaContent[]> {
  const options = { per: 100, sort: "position_desc" };
  const first = await getChannelContents(slug, options);
  const blocks = [...first.data];
  const totalPages = Math.ceil(first.meta.total_count / options.per);

  for (let page = 2; page <= totalPages; page++) {
    const contents = await getChannelContents(slug, { ...options, page });
    blocks.push(...contents.data);
    if (!contents.meta.has_more_pages) {
      break;
    }
  }
  return blocks;
}

export async function getProject(slug: string): Promise<ChannelProject | null> {
  const slugs = await projectChannelSlugs();
  if (!slugs.includes(slug)) {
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
    };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export { plainText };
