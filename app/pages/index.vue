<script setup lang="ts">
import { homeAccounts } from '../config/accounts'
import { toPostEntries } from '../utils/posts'

const { data: profile } = await useAsyncData('profile-content', () =>
  queryCollection('profile').path('/profile').first(),
)
const introduction = computed(() => profile.value?.description?.trim() ?? '')

useSiteSeo('Home', introduction.value)
definePageMeta({ cover: true })

const {
  data: recentPosts,
  error: postsError,
  refresh: refreshPosts,
  status: postsStatus,
} = await useAsyncData('home-recent-posts', () =>
  queryCollection('posts')
    .where('showOnHome', '=', true)
    .select('path', 'title', 'description', 'publishedAt')
    .order('publishedAt', 'DESC')
    .order('path', 'ASC')
    .limit(3)
    .all(),
)
</script>

<template>
  <div class="home-page">
    <SiteCover />
    <section
      class="home-intro home-content"
      :class="{ 'is-empty': !introduction }"
      aria-labelledby="profile-title"
    >
      <h2 id="profile-title">Profile</h2>
      <div class="intro-copy">
        <p v-if="introduction">{{ introduction }}</p>
        <UiTextArrowLink href="/profile" class="text-arrow-link">More about me</UiTextArrowLink>
      </div>
    </section>
    <section
      v-if="homeAccounts.length"
      class="home-accounts home-content"
      aria-labelledby="accounts-title"
    >
      <h2 id="accounts-title">Accounts</h2>
      <UiAccountList class="account-links" :items="homeAccounts" variant="spacious" />
    </section>
    <section
      class="recent-posts home-content"
      aria-labelledby="recent-title"
      :aria-busy="postsStatus === 'pending'"
    >
      <div class="section-header">
        <h2 id="recent-title">Recent posts</h2>
        <UiTextArrowLink href="/posts">All posts</UiTextArrowLink>
      </div>
      <UiListStatus
        v-if="postsError"
        kind="error"
        message="Could not load posts."
        :retry-disabled="postsStatus === 'pending'"
        bordered
        @retry="refreshPosts()"
      />
      <UiEntryList
        v-else-if="recentPosts?.length"
        :items="toPostEntries(recentPosts)"
        :heading-level="3"
      />
      <UiListStatus
        v-else-if="postsStatus === 'pending'"
        kind="loading"
        message="Loading posts…"
        bordered
      />
      <UiListStatus v-else kind="empty" message="No posts yet." bordered />
    </section>
  </div>
</template>

<style scoped lang="scss">
.home-content {
  width: min(800px, 100%);
  margin-inline: auto;

  h2 {
    margin: 0;
    font-size: 22px;
    line-height: 1.5;
    font-weight: 600;
  }
}
.home-intro {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  align-items: start;
  gap: 40px;
  padding-block: 80px 88px;

  .text-arrow-link {
    margin-top: 16px;
  }

  &.is-empty {
    padding-block: 48px 64px;

    .text-arrow-link {
      margin-top: 0;
    }
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 20px;
    padding-block: 48px 64px;

    &.is-empty {
      gap: 12px;
      padding-block: 32px 48px;
    }
  }
}
.intro-copy {
  max-width: 40em;
  min-width: 0;

  p {
    margin: 0;
    font-size: 18px;
    line-height: 1.8;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
}
.home-accounts {
  display: grid;
  grid-template-columns: 160px minmax(0, 1fr);
  align-items: start;
  gap: 40px;
  border-top: 1px solid var(--color-line);
  padding-block: 40px 80px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 12px;
    padding-block: 32px 64px;
  }
}
.account-links {
  min-width: 0;
}
.recent-posts {
  border-top: 1px solid var(--color-line);
  padding-block: 40px 96px;

  @media (max-width: 600px) {
    padding-block: 32px 72px;
  }
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 24px;
}
</style>
