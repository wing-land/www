import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: 'page',
      source: 'posts/**/*.md',
      schema: z.object({
        publishedAt: z.string(),
        tags: z.array(z.string()).default([]),
        showOnHome: z.boolean().default(true),
        updatedAt: z.string().optional(),
        showToc: z.boolean().default(false),
        tocMaxDepth: z.union([z.literal(2), z.literal(3)]).default(2),
        socialImage: z
          .object({
            src: z.string(),
            alt: z.string(),
            width: z.number().int().positive(),
            height: z.number().int().positive(),
          })
          .optional(),
      }),
    }),
    profile: defineCollection({
      type: 'page',
      source: 'profile.md',
      schema: z.object({
        title: z.string(),
        description: z.string().default(''),
      }),
    }),
    profileData: defineCollection({
      type: 'data',
      source: 'profile.yml',
      schema: z.object({
        name: z.string(),
        alias: z.string().optional(),
        avatar: z.object({ src: z.string(), alt: z.string() }),
        history: z.array(
          z.object({
            date: z.string().regex(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/),
            title: z.string(),
            description: z.string().optional(),
          }),
        ),
      }),
    }),
    galleryAlbums: defineCollection({
      type: 'data',
      source: 'gallery/*.yml',
      schema: z.object({
        order: z.number().int().positive(),
        title: z.string(),
        publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        description: z.string().optional(),
        tags: z.array(z.string()).default([]),
        cover: z.string(),
        socialImage: z.string(),
        photos: z
          .array(
            z.object({
              src: z.string(),
              alt: z.string(),
              caption: z.string().optional(),
            }),
          )
          .min(1),
      }),
    }),
  },
})
