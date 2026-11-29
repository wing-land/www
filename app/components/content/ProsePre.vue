<script setup lang="ts">
defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
  meta?: string
  class?: string
}>()
defineOptions({ inheritAttrs: false })
</script>

<template>
  <UiCodeBlock
    :code="code || ''"
    :language="language || 'text'"
    :filename="filename"
    :code-class="$props.class"
    ><slot
  /></UiCodeBlock>
</template>
