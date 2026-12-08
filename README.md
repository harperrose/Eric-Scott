# Eric Scott

Portfolio site. Channels, posts, and project pages are loaded from the [Are.na API](https://www.are.na/developers).

There is no CMS admin in this repository. Editing happens on Are.na. This app is a Next.js reader.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). Public channels load without a token. Set `ARENA_ACCESS_TOKEN` to a personal access token from [Are.na settings](https://www.are.na/settings/oauth) when a channel is private. `.env` is gitignored.

## Channels

| Env | Default | What it renders |
| --- | --- | --- |
| `ARENA_LANDING_CHANNEL` | `about-are-na` | Channel title, description, and the first page of blocks |
| `ARENA_POSTS_CHANNEL` | `are-na-blog` | Latest blocks: title, description, image, author, and date |
| `ARENA_PROJECT_CHANNELS` | `eric-daniel-misc,eric-daniel-new-balance,eric-daniel-sheetz` | One project page per channel slug |
| `ARENA_PROJECTS_CHANNEL` | unset | A channel whose contents are the project channels. When this is set, it is used instead of the comma-separated list |

A project channel uses its title as the name. Put the year in the description as `{1992}`; that year stays on the left in the image and list views, and the rest of the description is the caption. On the image view, scrolling moves between rows and only the centered row shows its year and caption. The first image in the channel is that row’s image.

The default project channels are:

- [Eric Daniel: Misc.](https://www.are.na/harper-daniel/eric-daniel-misc)
- [Eric Daniel: New Balance](https://www.are.na/harper-daniel/eric-daniel-new-balance)
- [Eric Daniel: Sheetz](https://www.are.na/harper-daniel/eric-daniel-sheetz)

The reader requests one page of contents per channel (up to 24 blocks) and revalidates every five minutes.
