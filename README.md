# Eric Scott

Portfolio site. Page and blog content is loaded from [ButterCMS](https://buttercms.com/docs).

There is no CMS admin panel in this repository. Editing happens in the ButterCMS dashboard. This app is a Next.js reader that uses the official JavaScript SDK.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Set `BUTTER_CMS_API_TOKEN` to your ButterCMS read API token
4. Start the site: `npm run dev`

Open [http://localhost:3000](http://localhost:3000). The home page loads the `landing-page` page type and the latest blog posts. `.env` is gitignored.

Node.js 20 or newer is required by the ButterCMS SDK.
