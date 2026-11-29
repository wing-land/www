<script setup lang="ts">
defineProps<{
  id: string
  title: string
  /** URL of the RSS feed for this page. */
  feed: string
}>()
</script>

<template>
  <div class="page-title">
    <h1 :id="id">{{ title }}</h1>
    <!-- A plain link in a new tab, because the feed is an XML file and not a route of the app. -->
    <UiButton
      class="feed-link"
      variant="ghost"
      icon="rss"
      :href="feed"
      link-component="a"
      target="_blank"
      :label="`${title} RSS feed`"
    />
  </div>
</template>

<style scoped lang="scss">
.page-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);

  h1 {
    margin: 0;
  }
}
// The icon is 1em, so the body size keeps it legible beside the large heading.
.feed-link {
  font-size: var(--font-size-body);
}
</style>
