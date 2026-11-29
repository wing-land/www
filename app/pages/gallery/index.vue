<script setup lang="ts">
import { computed } from 'vue'
import { toGalleryAlbum } from '../../config/gallery'

const { data } = await useAsyncData('gallery-albums', () =>
  queryCollection('galleryAlbums').order('order', 'ASC').order('stem', 'ASC').all(),
)
const albums = computed(() => (data.value ?? []).map(toGalleryAlbum))

useSiteSeo('Gallery')
</script>

<template>
  <GalleryContent :albums="albums" />
</template>
