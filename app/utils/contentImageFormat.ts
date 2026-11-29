export function contentImageFormat(src: string) {
  return /\.(svg|gif)(?:[?#]|$)/i.test(src) ? undefined : 'webp'
}
