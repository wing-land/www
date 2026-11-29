import { queryCollection } from '@nuxt/content/server'
import { site } from '#shared/site'

export default defineEventHandler(async (event) => {
  const posts = await queryCollection(event, 'posts')
    .select('path', 'title', 'description', 'publishedAt', 'tags')
    .order('publishedAt', 'DESC')
    .all()
  setResponseHeader(event, 'Content-Type', feedContentType)
  return renderRss({
    title: `Posts | ${site.name}`,
    description: `Posts of ${site.name}.`,
    path: '/posts',
    feedPath: '/posts/feed.xml',
    items: posts.map((post) => ({
      title: post.title,
      path: post.path,
      description: post.description,
      publishedAt: post.publishedAt,
      categories: post.tags,
    })),
  })
})
