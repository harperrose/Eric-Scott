# Eric Scott

Portfolio site. Page and blog content is loaded from [ButterCMS](https://buttercms.com/docs).

There is no CMS admin panel in this repository. Editing happens in the ButterCMS dashboard. This app is a Next.js reader that uses the official JavaScript SDK.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Set `BUTTER_CMS_API_TOKEN` to your ButterCMS read API token
4. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). The home page lists blog posts with `butter.post.list()` and loads the single page `landing-page` with `butter.page.retrieve('*', 'landing-page')`. The read token comes from `BUTTER_CMS_API_TOKEN`. Project pages live at `/projects` and `/projects/[slug]`. `.env` is gitignored.

## Portfolio projects

Projects are ButterCMS pages of type `project`. Page types are created in the dashboard; this read token cannot create the schema. Add a Page Type named **Project** with:

| Field | API slug | Type |
| --- | --- | --- |
| Title | `title` | Short text |
| Hero image | `hero_image` | Media |
| Overview | `overview` | Long text |
| Body | `body` | WYSIWYG |
| Gallery | `gallery` | Repeater with an `image` media field. `caption` is optional. |
| Related projects | `related_projects` | One-to-many reference to other Project pages |

Publish a page for each project. The site lists them and renders the hero, title, overview, body, gallery, and related projects.

Node.js 20 or newer is required by the ButterCMS SDK.
