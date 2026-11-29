export interface GalleryPhoto {
  src: string
  alt: string
  caption?: string
}

export interface GalleryAlbum {
  id: string
  title: string
  description?: string
  tags: string[]
  cover: string
  socialImage: string
  href: string
  photos: GalleryPhoto[]
}

export function toGalleryAlbum(
  source: Omit<GalleryAlbum, 'id' | 'href' | 'tags'> & { stem: string; tags?: string[] },
): GalleryAlbum {
  const id = source.stem.split('/').at(-1)!
  return {
    id,
    title: source.title,
    description: source.description,
    tags: source.tags ?? [],
    cover: source.cover,
    socialImage: source.socialImage,
    photos: source.photos,
    href: `/gallery/${encodeURIComponent(id)}`,
  }
}

export function getGalleryTags(albums: readonly GalleryAlbum[]) {
  return [...new Set(albums.flatMap((album) => album.tags))]
}
