<script setup lang="ts">
const props = defineProps<{
  src: string
  alt: string
  width: number | string
  height: number | string
  caption?: string
}>()
const image = useImage()
const format = computed(() => contentImageFormat(props.src))
const previewSrc = computed(() =>
  format.value ? image(props.src, { format: format.value }) : props.src,
)
</script>

<template>
  <UiFigure :src="previewSrc" :alt="alt" :caption="caption">
    <NuxtImg
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      :format="format"
      :provider="format ? undefined : 'none'"
      loading="lazy"
    />
  </UiFigure>
</template>
