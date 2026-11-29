<script setup lang="ts">
import { inject } from 'vue'
import { articleTableCaption } from './article-table-context'

defineOptions({ inheritAttrs: false })
const caption = inject(articleTableCaption, null)
</script>

<template>
  <table v-if="caption" v-bind="$attrs">
    <caption>
      {{
        caption
      }}
    </caption>
    <slot />
  </table>
  <UiTableScroll v-else
    ><table v-bind="$attrs">
      <slot /></table
  ></UiTableScroll>
</template>
