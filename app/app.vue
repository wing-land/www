<script setup lang="ts">
import { navigation, sourceCodeUrl } from './config/site'

const footerLinks = [
  { href: '#top', label: 'Back to top' },
  { href: sourceCodeUrl, label: 'Source code', external: true },
]
</script>

<template>
  <UiContainer>
    <UiSiteHeader
      :navigation="navigation"
      brand-href="/"
      brand-label="wing(land) home"
      :active-href="$route.path"
      match="prefix"
    >
      <template #brand><SiteWordmark /></template>
      <template #actions><SiteThemeControl /></template>
    </UiSiteHeader>
    <main
      id="main"
      :class="{ 'main-cover': $route.meta.cover, 'main-reading': $route.meta.reading }"
      tabindex="-1"
    >
      <NuxtPage />
    </main>
    <UiSiteFooter :links="footerLinks"
      ><template #brand><SiteWordmark /></template
    ></UiSiteFooter>
  </UiContainer>
</template>

<style scoped lang="scss">
main {
  min-height: 65vh;
  padding-block: 64px;

  &.main-cover {
    padding-top: 0;
  }

  &.main-reading {
    padding-block: 40px 80px;
  }

  @media (max-width: 600px) {
    padding-block: 40px;

    &.main-cover {
      padding-top: 0;
    }

    &.main-reading {
      padding-block: 24px 80px;
    }
  }
}
</style>
