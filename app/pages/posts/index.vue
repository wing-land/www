<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { toPostEntries } from '../../utils/posts'

useSiteSeo('Posts')
const {
  data: posts,
  error,
  refresh,
  status,
} = await useAsyncData('posts', () =>
  queryCollection('posts')
    .select('path', 'title', 'description', 'publishedAt', 'tags')
    .order('publishedAt', 'DESC')
    .order('path', 'ASC')
    .all(),
)

const selectedTag = shallowRef<string | null>(null)
const tags = computed(() => [...new Set(posts.value?.flatMap((post) => post.tags ?? []) ?? [])])
const visiblePosts = computed(() => {
  const tag = selectedTag.value
  return tag === null ? posts.value : posts.value?.filter((post) => (post.tags ?? []).includes(tag))
})
</script>

<template>
  <section class="posts-page" aria-labelledby="posts-title" :aria-busy="status === 'pending'">
    <SitePageTitle id="posts-title" class="posts-title" title="Posts" feed="/posts/feed.xml" />
    <UiTagFilter
      v-if="posts?.length && tags.length && !error"
      v-model="selectedTag"
      class="post-filters"
      :tags="tags"
      label="Filter posts by tag"
    />
    <UiListStatus
      v-if="error"
      kind="error"
      message="Could not load posts."
      :retry-disabled="status === 'pending'"
      @retry="refresh()"
    />
    <UiEntryList v-else-if="visiblePosts?.length" :items="toPostEntries(visiblePosts)" />
    <UiListStatus v-else-if="posts?.length" kind="empty" message="No posts with this tag." />
    <UiListStatus v-else-if="status === 'pending'" kind="loading" message="Loading posts…" />
    <UiListStatus v-else kind="empty" message="No posts yet." />
  </section>
</template>

<style scoped lang="scss">
.posts-page {
  max-width: 800px;
  margin-inline: auto;
}
.posts-title {
  margin-bottom: 32px;
}
.post-filters {
  margin-bottom: 24px;
}
</style>
