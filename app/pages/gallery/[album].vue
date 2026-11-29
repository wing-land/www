<script setup lang="ts">
import { computed } from 'vue'
import { toGalleryAlbum } from '../../config/gallery'

const route = useRoute()
const { data } = await useAsyncData('gallery-albums', () =>
  queryCollection('galleryAlbums').order('order', 'ASC').order('stem', 'ASC').all(),
)
const albums = computed(() => (data.value ?? []).map(toGalleryAlbum))
const album = albums.value.find((item) => item.id === route.params.album)
if (!album) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

useSiteSeo(album.title, album.description, {
  src: album.socialImage,
  alt: album.photos[0]?.alt ?? album.title,
  width: 1200,
  height: 630,
})
</script>

<template>
  <GalleryContent :albums="albums" :active-album="album" />
</template>
