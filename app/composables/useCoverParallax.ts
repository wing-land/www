import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/** Writes `--cover-scroll` (px scrolled past the top of the element) on the element for CSS transforms. */
export function useCoverParallax(target: Ref<HTMLElement | null>) {
  let frame = 0
  let visible = false
  let observer: IntersectionObserver | null = null
  let motion: MediaQueryList | null = null

  function render() {
    frame = 0
    const element = target.value
    if (!element) return
    const scrolled = Math.max(0, -element.getBoundingClientRect().top)
    element.style.setProperty('--cover-scroll', scrolled.toFixed(1))
  }

  function schedule() {
    if (!visible || frame || motion?.matches) return
    frame = requestAnimationFrame(render)
  }

  function onMotionChange() {
    if (motion?.matches) target.value?.style.removeProperty('--cover-scroll')
    else schedule()
  }

  onMounted(() => {
    const element = target.value
    if (!element) return
    motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', onMotionChange)
    observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      schedule()
    })
    observer.observe(element)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
  })

  onBeforeUnmount(() => {
    if (frame) cancelAnimationFrame(frame)
    observer?.disconnect()
    motion?.removeEventListener('change', onMotionChange)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
  })
}
