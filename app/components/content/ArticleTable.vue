<script setup lang="ts">
import { provide } from 'vue'
import { articleTableCaption } from './article-table-context'

const props = defineProps<{ caption: string }>()
provide(articleTableCaption, props.caption)
</script>

<template>
  <UiTableScroll :label="caption"><slot /></UiTableScroll>
</template>
