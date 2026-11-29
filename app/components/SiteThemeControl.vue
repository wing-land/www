<script setup lang="ts">
const colorMode = useColorMode()
</script>

<template>
  <UiThemePicker
    :model-value="colorMode.unknown ? 'system' : colorMode.preference"
    @update:model-value="colorMode.preference = $event"
  />
</template>
