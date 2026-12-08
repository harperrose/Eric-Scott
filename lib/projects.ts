import {
  ArenaError,
  getChannel,
  getChannelContents,
  imageUrl,
  markdownHtml,
  plainText,
  type ArenaContent,
} from "./arena";

/**
 * A project page is an Are.na channel.
 * The channel title is the name, the channel description is the description,
 * the first image is the hero, and the remaining images are the gallery.
 *
 * Set ARENA_PROJECTS_CHANNEL to a channel whose contents are those project
 * channels, or ARENA_PROJECT_CHANNELS to a comma-separated list of slugs.
 * The first image in each channel, in the order Are.na shows it, is the hero.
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
  description: string;
  hero: MediaAsset | null;
  gallery: GalleryImage[];
  body: string;
  related: RelatedProject[];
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
    const channelDescription = markdownHtml(channel.description);
    return {
      slug: channel.slug,
      name: channel.title,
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
    };
  } catch (error) {
    if (error instanceof ArenaError && error.status === 404) {
      throw new ArenaError(`Are.na channel “${slug}” was not found.`, 404);
    }
    throw error;
  }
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

export async function getProject(slug: string): Promise<PortfolioProject | null> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug) ?? null;
}

export { plainText };
