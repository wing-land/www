<template>
  <span class="wordmark"
    >wing<span class="bracket">(</span><span class="land">land</span
    ><span class="bracket">)</span></span
  >
</template>

<style scoped lang="scss">
.wordmark {
  font-weight: 650;
  letter-spacing: var(--wordmark-tracking, -0.04em);

  .land {
    color: var(--wordmark-land, var(--color-muted));
  }

  .bracket {
    color: var(--wordmark-accent, var(--color-accent));
  }
}
</style>
