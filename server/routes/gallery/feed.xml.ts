import { queryCollection } from '@nuxt/content/server'
import { site } from '#shared/site'

export default defineEventHandler(async (event) => {
  const albums = await queryCollection(event, 'galleryAlbums').order('publishedAt', 'DESC').all()
  setResponseHeader(event, 'Content-Type', feedContentType)
  return renderRss({
    title: `Gallery | ${site.name}`,
    description: `Photo albums of ${site.name}.`,
    path: '/gallery',
    feedPath: '/gallery/feed.xml',
    items: albums.map((album) => ({
      title: album.title,
      path: `/gallery/${encodeURIComponent(album.stem.split('/').at(-1)!)}`,
      description: album.description,
      publishedAt: album.publishedAt,
      categories: album.tags,
    })),
  })
})
