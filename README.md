# Eric Scott

Portfolio site. Channels, posts, and project pages are loaded from the [Are.na API](https://www.are.na/developers).

There is no CMS admin in this repository. Editing happens on Are.na. This app is a Next.js reader.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). Public channels load without a token. Set `ARENA_ACCESS_TOKEN` to a personal access token from [Are.na settings](https://www.are.na/settings/oauth) when a channel is private. `.env` is gitignored.

## Work and categories

| Env | Default | What it renders |
| --- | --- | --- |
| `ARENA_LANDING_CHANNEL` | `about-are-na` | Channel title, description, and the first page of blocks |
| `ARENA_POSTS_CHANNEL` | `are-na-blog` | Latest blocks: title, description, image, author, and date |
| `ARENA_USER` | `eric-daniel` | Account whose work and channels populate the portfolio |
| `ARENA_PROJECT_CHANNELS` | unset | Optional curated comma-separated list of project channels instead of the account feed |
| `ARENA_PROJECTS_CHANNEL` | unset | Optional index channel whose nested channels override both the comma-separated list and account feed |

The [user contents endpoint](https://www.are.na/developers/explore/user/eric-daniel/contents) supplies the work. The List view includes all the account’s visible work blocks; the Image view shows items with an image. Channels serve as categories, and work connected to more than one channel appears under each relevant filter. Work with no matching channel appears under **Uncategorized** as well as **All work**.

A channel’s project page includes its full contents. Put a year in a block or channel description as `{1992}` to display it on the left. Only the centered row in Image view shows its year and caption. The reader follows Are.na’s pagination and revalidates every five minutes.
