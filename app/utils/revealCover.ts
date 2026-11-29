/**
 * Marks the cover ready once both photos decode, which starts its intro animation.
 * It is also inlined into the HTML as `(${revealCover})(document)` so it can run before hydration;
 * keep it self-contained. `doc` is a parameter because the server build rewrites the `document` global.
 * The markers are data attributes the template never binds, so Vue does not overwrite them.
 */
export function revealCover(doc: Document) {
  const wrap = doc.querySelector<HTMLElement>('.cover-wrap')
  if (!wrap || wrap.dataset.coverReady !== undefined) return
  const plate = wrap.querySelector<HTMLImageElement>('.plate')
  const avatar = wrap.querySelector<HTMLImageElement>('.avatar')
  void Promise.allSettled([plate?.decode(), avatar?.decode()]).then(([, avatarResult]) => {
    if (avatarResult.status === 'rejected') wrap.dataset.avatarFailed = ''
    wrap.dataset.coverReady = ''
  })
}
