<script setup lang="ts">
defineProps<{ href?: string; target?: string }>()
</script>

<template>
  <UiLink :href="href || ''" :target="target"><slot /></UiLink>
</template>
