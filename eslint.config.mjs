import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  { ignores: ['.agents/**', '.codex/**'] },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/html-self-closing': ['error', { html: { void: 'always' } }],
    },
  },
)
