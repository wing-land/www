<script setup lang="ts">
import { profileAccounts } from '../config/accounts'

const { data: profile } = await useAsyncData('profile-content', () =>
  queryCollection('profile').path('/profile').first(),
)
const { data } = await useAsyncData('profile-data', () => queryCollection('profileData').first())
const profileData = data.value
if (!profileData) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

useSiteSeo('Profile', profile.value?.description)
</script>

<template>
  <div class="profile-page">
    <h1>Profile</h1>
    <UiProfileIdentity
      heading-id="profile-name"
      :name="profileData.name"
      :alias="profileData.alias"
      :image-src="profileData.avatar.src"
      :image-alt="profileData.avatar.alt"
    >
      <template v-if="profile?.body?.value?.length" #description>
        <ContentRenderer :value="profile" />
      </template>
    </UiProfileIdentity>
    <section
      v-if="profileAccounts.length"
      class="profile-accounts"
      aria-labelledby="accounts-title"
    >
      <h2 id="accounts-title">Accounts</h2>
      <UiAccountList :items="profileAccounts" variant="spacious" />
    </section>
    <section class="profile-history" aria-labelledby="history-title">
      <h2 id="history-title">History</h2>
      <UiTimeline v-if="profileData.history.length" :items="profileData.history" />
      <UiListStatus v-else class="empty-history" kind="empty" message="No history yet." />
    </section>
  </div>
</template>

<style scoped lang="scss">
.profile-page {
  width: min(800px, 100%);
  margin-inline: auto;

  // Nuxt Content links each heading to itself. Like `.prose` in posts, drop the link underline.
  :deep(:is(h2, h3, h4, h5, h6) > a) {
    text-decoration: none;
  }
}
h1 {
  margin: 0 0 32px;
}
h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.5;
}
.profile-accounts {
  padding-top: 48px;

  :deep(.account-list) {
    margin-top: 24px;
  }
}
.profile-history {
  margin-top: 64px;
  padding-top: 48px;
  border-top: 1px solid var(--color-line);

  @media (max-width: 600px) {
    margin-top: 48px;
  }
}
.empty-history {
  margin-top: 32px;
}
</style>
