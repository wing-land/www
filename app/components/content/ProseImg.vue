<script setup lang="ts">
const props = defineProps<{
  src: string
  alt?: string
  width?: number | string
  height?: number | string
}>()
const image = useImage()
const format = computed(() => contentImageFormat(props.src))
const previewSrc = computed(() =>
  format.value ? image(props.src, { format: format.value }) : props.src,
)
</script>

<template>
  <UiImageLightbox :src="previewSrc" :alt="alt || ''">
    <NuxtImg
      :src="src"
      :alt="alt || ''"
      :width="width"
      :height="height"
      :format="format"
      :provider="format ? undefined : 'none'"
      loading="lazy"
    />
  </UiImageLightbox>
</template>

<style scoped lang="scss">
/* Reserve space before an undimensioned Markdown image enters the viewport. */
img {
  aspect-ratio: auto 16 / 9;
}
</style>
