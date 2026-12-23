# Eric Scott

Portfolio site. Channels, posts, and project pages are loaded from the [Are.na API](https://www.are.na/developers).

There is no CMS admin in this repository. Editing happens on Are.na. This app is a Next.js reader.

Typography uses [Lack by Adrien Midzic](https://gitlab.com/velvetyne/lack), self-hosted under the [SIL Open Font License](public/fonts/Lack-LICENSE.txt).

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). For local development only, `ARENA_ACCESS_TOKEN` can read channels your account has access to. Static builds use only content Are.na exposes without signing in. `.env` is gitignored.

## GitHub Pages

1. In the repository’s [Pages settings](https://github.com/harperrose/Eric-Scott/settings/pages), set **Build and deployment → Source** to **Deploy from a branch**.
2. Select **`main`** and **`/docs`**, then save. GitHub publishes the committed files in `docs/` without a repository Actions workflow.

The [public site](https://harperrose.github.io/Eric-Scott/) displays the Are.na snapshot from the last successful build. To refresh the work or publish code changes, run `npm ci` and `npm run build:pages`, then commit the regenerated `docs/` and merge it into `main`. A failed build leaves the previous export intact.

For a root-path preview, run `npm run build` and serve `out/` with a static file server. `npm run build:pages` builds for `/Eric-Scott/`; set `PAGES_BASE_PATH` to override it if the site moves to another path or a custom domain.

## Work and categories

| Env | Default | What it renders |
| --- | --- | --- |
| `ARENA_LANDING_CHANNEL` | `about-are-na` | Channel title, description, and the first page of blocks |
| `ARENA_POSTS_CHANNEL` | `are-na-blog` | Latest blocks: title, description, image, author, and date |
| `ARENA_USER` | `eric-daniel` | Account whose work and channels populate the portfolio |
| `ARENA_PROJECT_CHANNELS` | unset | Optional curated comma-separated list of project channels instead of the account feed |
| `ARENA_PROJECTS_CHANNEL` | unset | Optional index channel whose nested channels override both the comma-separated list and account feed |

The [user contents endpoint](https://www.are.na/developers/explore/user/eric-daniel/contents) supplies the work. The Image view shows one full-height cover per channel: its first Image block in the same order as the project page. Channels without an Image block remain available in the List filters. The List view includes all the account’s visible work blocks; work connected to more than one channel appears under each relevant filter. Work with no matching channel appears under **Uncategorized** as well as **All work**.

On the Image view, the timeline always shows every year from 1998 through 2026, and projects run from oldest to newest. Undated projects use the temporary year 2000. The large wordmark tracks the scroll position as it slides up and the bottom navigation rises into view. Scroll back to the top to bring the wordmark back and tuck the navigation away. Select a year with work to jump to a cover; select it again to cycle through other projects from the same year. Select a cover or title above the timeline to open the project. **Big**, **Medium**, and **Small** change the cover scale.

A channel’s project page includes its full contents. Put a year in a channel description or its cover’s description as `{1992}` to label that project on the timeline. Block descriptions can also label individual items in List view. The build follows Are.na’s pagination.

Project pages open with an oversized title that shrinks to one-third of the page width on desktop as you scroll. The same scroll reveals the bottom navigation with Eric Daniel, About, and Contact; the Big, Medium, and Small controls are available on the homepage only. Scrolling back to the top reverses the transition. List view remains available at `/?view=list`.

The editorial [About page](https://harperrose.github.io/Eric-Scott/about/) has its own layout and section links. Its copy is in `app/about/page.tsx`; the three photos were cropped from the supplied design and can be replaced in `app/about/images/` when original files are available.

To group project blocks under a subcategory, connect those same blocks to another channel in the portfolio, such as **Process**. The project page shows a **Subcategory** filter for each channel it shares blocks with. **All blocks** still shows the project’s complete contents in channel order. Rebuild and publish `docs/` after changing those connections.
