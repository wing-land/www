# wing(land)

## Development

Use the Node.js version specified in [.node-version](.node-version) and the pnpm version specified in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox  # One-time setup for pnpm test:e2e
```

| Command             | Description                                          |
| ------------------- | ---------------------------------------------------- |
| `pnpm dev`          | Start the development server (http://localhost:3000) |
| `pnpm build`        | Build the site                                       |
| `pnpm preview`      | Preview the production build                         |
| `pnpm lint`         | Run ESLint and Stylelint                             |
| `pnpm lint:styles`  | Run Stylelint only                                   |
| `pnpm format`       | Format files with Prettier                           |
| `pnpm format:check` | Check formatting with Prettier                       |
| `pnpm typecheck`    | Check types                                          |
| `pnpm test:e2e`     | Run end-to-end tests with Playwright                 |

Run `pnpm build` before `pnpm test:e2e`. The tests start and run against the built site.

## Publishing content

### Posts

Save posts as Markdown files in `content/posts/`. The filename determines the post URL.

```markdown
---
title: 'Post title'
description: 'Post summary'
publishedAt: '2026-10-28' # YYYY-MM-DD
updatedAt: '2026-10-30' # YYYY-MM-DD, optional
tags: ['Web']
---

Write the post here.
```

The frontmatter fields are defined in [content.config.ts](content.config.ts).

You can embed PNG, JPEG, and WebP images in posts. Put the images in a directory such as `public/images/posts/` and include the file extension in the path, as in `![Image description](/images/posts/example.png)`. To add a caption with `article-figure`, use the same path for `src`. Nuxt Image serves local images as WebP and serves SVG and GIF files in their original formats.

Use the `socialImage` frontmatter field to specify the image for the social sharing card.

```yaml
socialImage:
  src: '/images/posts/example-social.jpg'
  alt: 'Image description'
  width: 1200
  height: 630
```

All posts in `content/posts/` are published. Set `showOnHome: false` to hide a post from the home page.

### Profile

Write the profile text in [content/profile.md](content/profile.md). Set the name, avatar, and history in [content/profile.yml](content/profile.yml).

```yaml
name: wing
alias: '(wingland)' # Optional
avatar:
  src: /images/profile/avatar.webp
  alt: Profile photo
history:
  - date: '2026-04' # YYYY, YYYY-MM, or YYYY-MM-DD
    title: History entry title
    description: Details about the entry # Optional
```

Set `history: []` to omit the history.

### Gallery

Create one YAML file per album in `content/gallery/`. The filename determines the album URL. Put the photos in `public/images/gallery/`. Album covers and photos follow the same image format rules as post images.

```yaml
order: 1
title: A neighborhood walk
publishedAt: '2026-11-28'
description: Photos from a walk around the neighborhood.
tags: [Everyday life]
cover: /images/gallery/example-cover.webp
socialImage: /images/gallery/example-social.jpg
photos:
  - src: /images/gallery/example-1.webp
    alt: Riverside footpath
    caption: Taken on an evening walk
```

The required `publishedAt` field sets the date in the RSS feed and is used for sorting. The optional `description` appears above the photos on the album page.

### RSS feeds

The site serves RSS 2.0 feeds for posts at `/posts/feed.xml` and for the gallery at `/gallery/feed.xml`. Both feeds are generated as static files at build time. Each item includes a title, summary (`description`), link, date, and tags.
