<script setup lang="ts">
const route = useRoute()
definePageMeta({ reading: true })
const { data: post } = await useAsyncData(route.path, () =>
  queryCollection('posts').path(route.path).first(),
)
if (!post.value) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
useSiteSeo(post.value.title, post.value.description, post.value.socialImage, {
  publishedAt: post.value.publishedAt,
  modifiedAt: post.value.updatedAt,
  tags: post.value.tags,
})

const { data: timeline } = await useAsyncData('posts-timeline', () =>
  queryCollection('posts')
    .select('path', 'title', 'publishedAt')
    .order('publishedAt', 'DESC')
    .order('path', 'ASC')
    .all(),
)
const position = computed(() => timeline.value?.findIndex((item) => item.path === route.path) ?? -1)
const older = computed(() => {
  const item = position.value >= 0 ? timeline.value?.[position.value + 1] : undefined
  return item ? { href: item.path, title: item.title, publishedAt: item.publishedAt } : undefined
})
const newer = computed(() => {
  const item = position.value > 0 ? timeline.value?.[position.value - 1] : undefined
  return item ? { href: item.path, title: item.title, publishedAt: item.publishedAt } : undefined
})

// Without the query or hash, so the copied link always points at the article itself.
const shareUrl = useRequestURL().origin + route.path

const tocLinks = computed(() => post.value?.body?.toc?.links || [])
const showToc = computed(() => Boolean(post.value?.showToc && tocLinks.value.length))
// The first paragraph is the introduction. Keep the TOC immediately after it.
const leadCount = computed(() =>
  showToc.value && post.value?.body?.value?.[0]?.[0] === 'p' ? 1 : 0,
)
const lead = computed(() =>
  leadCount.value
    ? { ...post.value!, body: { ...post.value!.body, value: post.value!.body.value.slice(0, 1) } }
    : null,
)
const remaining = computed(() =>
  leadCount.value
    ? { ...post.value!, body: { ...post.value!.body, value: post.value!.body.value.slice(1) } }
    : post.value,
)
</script>

<template>
  <article v-if="post" class="prose">
    <UiArticleHeader
      :title="post.title"
      :published-at="post.publishedAt"
      :updated-at="post.updatedAt"
    />
    <ContentRenderer v-if="lead" :value="lead" />
    <div v-if="showToc" class="toc-placement">
      <UiArticleToc :links="tocLinks" :depth="post.tocMaxDepth || 2" />
    </div>
    <ContentRenderer v-if="remaining" :value="remaining" />
    <UiArticleEnding :older="older" :newer="newer" list-href="/posts" :share-url="shareUrl" />
  </article>
</template>

<style scoped lang="scss">
.prose {
  position: relative;
  max-width: var(--width-prose);
  margin-inline: auto;
  overflow-wrap: anywhere;

  /* Keep the 640px article centered and use the space beside it. */
  @media (min-width: 1280px) {
    .toc-placement {
      position: absolute;
      top: 0;
      bottom: 0;
      left: calc(100% + 24px);
      width: 240px;
    }
  }
}
</style>
