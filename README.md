# Eric Scott

Portfolio site. Page and blog content is loaded from [ButterCMS](https://buttercms.com/docs).

There is no CMS admin panel in this repository. Editing happens in the ButterCMS dashboard. This app is a Next.js reader that uses the official JavaScript SDK.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Set `BUTTER_CMS_API_TOKEN` to your ButterCMS read API token
4. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). The home page lists blog posts with `butter.post.list()` and loads the single page `landing-page` with `butter.page.retrieve('*', 'landing-page')`. The read token comes from `BUTTER_CMS_API_TOKEN`. Project pages live at `/projects` and `/projects/[slug]`. `.env` is gitignored.

## Project pages

Projects are a category of their own, separate from blog posts. Each project page has a name, a description, a hero image, and an image gallery. The site ships three of these pages, with images in `public/images/projects/`:

- Cedar porch — `/projects/cedar-porch`
- Shop bench — `/projects/shop-bench`
- Garden path — `/projects/garden-path`

Pages published in ButterCMS under the page type `project` are listed beside these. Map `title` to the name, `overview` to the description, `hero_image` to the hero, and a `gallery` repeater (an `image` field, optional `caption`) to the gallery.

Node.js 20 or newer is required by the ButterCMS SDK.
