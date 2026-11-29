<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef } from 'vue'
import { getGalleryTags, type GalleryAlbum } from '../config/gallery'

const props = defineProps<{ albums: readonly GalleryAlbum[]; activeAlbum?: GalleryAlbum }>()
const route = useRoute()
const image = useImage()
const restoreFocusId = useState<string | null>('gallery-restore-focus', () => null)
const galleryTags = computed(() => getGalleryTags(props.albums))

const selectedTag = shallowRef<string | null>(
  typeof route.query.tag === 'string' && galleryTags.value.includes(route.query.tag)
    ? route.query.tag
    : null,
)
const visibleAlbums = computed(() =>
  selectedTag.value
    ? props.albums.filter((album) => album.tags.includes(selectedTag.value!))
    : props.albums,
)

const viewer = shallowRef<{ open: (album: GalleryAlbum) => void } | null>(null)

function imageUrl(src: string) {
  const format = contentImageFormat(src)
  return format ? image(src, { format }) : src
}

onMounted(() => {
  const album = props.activeAlbum
  if (album) {
    viewer.value?.open({
      ...album,
      photos: album.photos.map((photo) => ({ ...photo, src: imageUrl(photo.src) })),
    })
  } else if (restoreFocusId.value) {
    nextTick(() => {
      document.querySelector<HTMLElement>(`[data-album-id="${restoreFocusId.value}"]`)?.focus()
      restoreFocusId.value = null
    })
  }
})

function openAlbum(album: GalleryAlbum) {
  return navigateTo({
    path: album.href,
    query: selectedTag.value ? { tag: selectedTag.value } : {},
  })
}

async function onViewerClose() {
  if (!props.activeAlbum) return
  restoreFocusId.value = props.activeAlbum.id
  await navigateTo(
    { path: '/gallery', query: selectedTag.value ? { tag: selectedTag.value } : {} },
    { replace: true },
  )
}
</script>

<template>
  <section class="gallery-page" aria-labelledby="gallery-title">
    <SitePageTitle id="gallery-title" title="Gallery" feed="/gallery/feed.xml" />

    <UiTagFilter
      v-if="albums.length"
      v-model="selectedTag"
      class="gallery-filters"
      :tags="galleryTags"
      label="Filter albums by tag"
    />

    <div v-if="visibleAlbums.length" class="album-grid">
      <UiPhotoAlbumCard
        v-for="album in visibleAlbums"
        :key="album.id"
        class="album-card"
        :cover="imageUrl(album.cover)"
        :cover-alt="album.photos[0]?.alt ?? ''"
        :title="album.title"
        :count-label="`${album.photos.length} photos`"
        :tags="album.tags"
        :open-label="`Open ${album.title} album, ${album.photos.length} photos`"
        :data-album-id="album.id"
        @click="openAlbum(album)"
      />
    </div>
    <UiListStatus
      v-else
      kind="empty"
      :message="albums.length ? 'No albums with this tag.' : 'No albums yet.'"
    />

    <UiPhotoAlbumViewer ref="viewer" @close="onViewerClose" />
  </section>
</template>

<style scoped lang="scss">
.gallery-page {
  width: 100%;
}
.gallery-filters {
  margin: 36px 0 28px;

  @media (max-width: 650px) {
    margin-block: 28px 24px;
  }
}
.album-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px 20px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 650px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 12px;
  }
}
</style>
