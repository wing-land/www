<script setup lang="ts">
import { onMounted, shallowRef } from 'vue'
import { revealCover } from '../utils/revealCover'

const SCENE_WIDTH = 1220
// The avatar layer is moved right of where it sits in the photo; the HUD follows it.
const AVATAR_SHIFT = 100
const HEAD = { x: 770 + AVATAR_SHIFT, y: 236 }
// The face sits a little up and to the right of the head center; the box spans 84 above to 104 below.
const FACE = { x: HEAD.x + 10, y: HEAD.y - 8 }
const reticle = [
  `M${FACE.x - 82} ${FACE.y - 68}v-16h16`,
  `M${FACE.x + 82} ${FACE.y - 68}v-16h-16`,
  `M${FACE.x - 82} ${FACE.y + 88}v16h16`,
  `M${FACE.x + 82} ${FACE.y + 88}v16h-16`,
].join('')
const stageStyle = {
  '--avatar-shift': `${(AVATAR_SHIFT / SCENE_WIDTH) * 100}%`,
  '--head-ratio': HEAD.x / SCENE_WIDTH,
  '--head-origin': `${HEAD.x}px ${HEAD.y}px`,
  '--reticle-origin': `${FACE.x}px ${FACE.y + 10}px`,
}
const IMAGE_SIZES =
  '(max-width: 600px) calc((100vw - 40px) * 2.26), (min-width: 1218px) 1120px, 92vw'

function polar(radius: number, degrees: number) {
  const angle = ((degrees - 90) * Math.PI) / 180
  return { x: HEAD.x + radius * Math.cos(angle), y: HEAD.y + radius * Math.sin(angle) }
}

function arc(radius: number, from: number, to: number) {
  const start = polar(radius, from)
  const end = polar(radius, to)
  const large = to - from > 180 ? 1 : 0
  return `M${start.x.toFixed(1)} ${start.y.toFixed(1)}A${radius} ${radius} 0 ${large} 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
}

const ticks = Array.from({ length: 72 }, (_, i) => {
  const outer = polar(214, i * 5)
  const inner = polar(i % 6 === 0 ? 200 : 207, i * 5)
  return `M${inner.x.toFixed(1)} ${inner.y.toFixed(1)}L${outer.x.toFixed(1)} ${outer.y.toFixed(1)}`
}).join('')

const innerArcs = [arc(172, 20, 88), arc(172, 140, 168), arc(172, 220, 320)]
const outerArcs = [arc(300, 300, 340), arc(300, 30, 52), arc(300, 120, 150)]

const rulerTicks = Array.from({ length: 18 }, (_, i) => {
  const y = 80 + i * 16
  return `M44 ${y}h${i % 4 === 0 ? 12 : 6}`
}).join('')

// The ground is the top of a large circle centered under the avatar.
const GROUND_RADIUS = 4200
function groundArc(peak: number) {
  const cy = peak + GROUND_RADIUS
  const y = (x: number) => (cy - Math.sqrt(GROUND_RADIUS ** 2 - (x - HEAD.x) ** 2)).toFixed(1)
  return `M-20 ${y(-20)}A${GROUND_RADIUS} ${GROUND_RADIUS} 0 0 1 1240 ${y(1240)}`
}
const horizon = groundArc(468)
const ground = `${horizon}V540H-20Z`
const groundLines = [478, 492, 512, 540].map(groundArc)

// Bands lean like "/": x moves left by BAND_LEAN for each unit down.
const BAND_LEAN = 0.45
function band(xTop: number, width: number, yStart: number, yEnd: number) {
  const at = (x: number, y: number) => `${(x - BAND_LEAN * y).toFixed(1)},${y}`
  return [at(xTop, yStart), at(xTop + width, yStart), at(xTop + width, yEnd), at(xTop, yEnd)].join(
    ' ',
  )
}
const bands = [
  { points: band(1030, 150, 0, 540), kind: 'solid' },
  { points: band(210, 130, 0, 330), kind: 'hatch' },
  { points: band(384, 6, 0, 170), kind: 'strong' },
  { points: band(1200, 36, 0, 540), kind: 'outline' },
  { points: band(620, 3, 40, 230), kind: 'strong' },
]

const cover = shallowRef<HTMLElement | null>(null)
useCoverParallax(cover)

// The scene stays hidden until both photos decode, so alt text never flashes and the intro plays once.
onMounted(() => revealCover(document))
useHead({
  script: [{ innerHTML: `(${revealCover})(document)`, tagPosition: 'bodyClose' }],
  noscript: [
    { textContent: '<style>.cover-wrap *{opacity:1!important;animation:none!important}</style>' },
  ],
})
</script>

<template>
  <div class="cover-wrap">
    <section ref="cover" class="cover" aria-labelledby="cover-name">
      <div class="stage" :style="stageStyle">
        <img
          class="layer plate"
          src="/images/cover/studio-plate-1220.webp"
          srcset="
            /images/cover/studio-plate-1220.webp 1220w,
            /images/cover/studio-plate-2440.webp 2440w
          "
          :sizes="IMAGE_SIZES"
          width="2440"
          height="1080"
          alt=""
        />
        <svg class="layer xr-back" viewBox="0 0 1220 540" aria-hidden="true" focusable="false">
          <defs>
            <pattern
              id="cover-hatch"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <path d="M0 0V7" class="hatch-line" />
            </pattern>
            <linearGradient id="cover-ground-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" class="ground-stop-top" />
              <stop offset="1" class="ground-stop-bottom" />
            </linearGradient>
          </defs>
          <g class="bands">
            <polygon
              v-for="(item, i) in bands"
              :key="item.points"
              :points="item.points"
              :class="`band band-${item.kind}`"
              :style="{ '--i': i }"
            />
          </g>
          <g class="ruler">
            <path d="M44 80V352" />
            <path :d="rulerTicks" />
          </g>
          <g class="ground">
            <path :d="ground" class="ground-fill" />
            <path v-for="d in groundLines" :key="d" :d="d" class="ground-line" />
            <path :d="horizon" class="horizon" pathLength="1" />
          </g>
          <g class="rings">
            <circle :cx="HEAD.x" :cy="HEAD.y" r="252" class="dotted" />
            <g class="spin">
              <circle :cx="HEAD.x" :cy="HEAD.y" r="214" />
              <path :d="ticks" />
            </g>
            <g class="spin spin-reverse">
              <path v-for="d in innerArcs" :key="d" :d="d" class="accent" />
            </g>
            <g class="spin">
              <path v-for="d in outerArcs" :key="d" :d="d" />
            </g>
          </g>
        </svg>
        <img
          class="layer avatar"
          src="/images/cover/studio-avatar-1220.webp"
          srcset="
            /images/cover/studio-avatar-1220.webp 1220w,
            /images/cover/studio-avatar-2440.webp 2440w
          "
          :sizes="IMAGE_SIZES"
          width="2440"
          height="1200"
          fetchpriority="high"
          alt="An avatar with black cat-eared hair and pink streaks making peace signs"
        />
        <svg class="layer xr-front" viewBox="0 0 1220 540" aria-hidden="true" focusable="false">
          <path class="reticle" :d="reticle" />
          <path class="frame" d="M24 44V24h20M1196 44V24h-20M24 496v20h20M1196 496v20h-20" />
        </svg>
      </div>
      <div class="cover-name">
        <h1 id="cover-name"><SiteWordmark /></h1>
      </div>
    </section>
    <a class="scroll-cue" href="#profile-title">
      <span>Scroll</span>
      <UiIcon name="chevron-down" class="scroll-cue-icon" />
    </a>
  </div>
</template>

<style scoped lang="scss">
// The wordmark uses the same theme tokens as the header logo; the scene is tinted per theme.
// The stage has no stacking context, so z-index orders the wordmark between its layers.
.cover {
  --cover-line: var(--color-muted);
  --cover-line-opacity: 0.45;
  --cover-accent: var(--color-accent);
  --cover-plate-filter: brightness(1.42) contrast(0.72);
  --cover-avatar-filter: none;
  --cover-ground: #fff;
  --cover-band-opacity: 0.16;
  --cover-scroll: 0;

  position: relative;
  container-type: inline-size;
  overflow: hidden;
  aspect-ratio: 2440 / 1080;
  background: var(--color-surface);

  @media (max-width: 600px) {
    aspect-ratio: 1;
  }
}
:root.dark .cover,
:root[data-theme='dark'] .cover {
  --cover-line-opacity: 0.55;
  --cover-plate-filter: brightness(0.3) contrast(1.2);
  --cover-avatar-filter: brightness(0.94);
  --cover-ground: #000;
  --cover-band-opacity: 0.22;
}
.stage {
  position: absolute;
  inset: 0;

  // Keeps the face centered when the square crop is narrower than the scene.
  @media (max-width: 600px) {
    right: auto;
    left: calc(50% - var(--head-ratio) * 226%);
    width: 226%;
  }
}
// Decorative layers; the avatar covers the whole stage, so it must not take clicks meant for the wordmark.
.layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
}
svg.layer {
  height: auto;
  aspect-ratio: 1220 / 540;
  overflow: visible;
  fill: none;
  stroke: var(--cover-line);

  path,
  circle,
  rect {
    vector-effect: non-scaling-stroke;
  }
}
img.layer {
  display: block;
  height: auto;
}
.plate {
  z-index: 0;
  filter: var(--cover-plate-filter);
  animation: plate-in 0.8s ease-out both;
  translate: 0 calc(var(--cover-scroll) * 0.2px);
}
.xr-back {
  z-index: 1;
  stroke-width: 1;
  translate: 0 calc(var(--cover-scroll) * 0.15px);

  .band {
    animation: band-in 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
    animation-delay: calc(0.25s + var(--i) * 0.07s);
  }

  .band-solid {
    fill: var(--cover-accent);
    fill-opacity: var(--cover-band-opacity);
    stroke: none;
  }

  .band-hatch {
    fill: url(#cover-hatch);
    stroke: var(--cover-accent);
    stroke-opacity: 0.5;
  }

  .hatch-line {
    stroke: var(--cover-accent);
    stroke-opacity: 0.45;
    stroke-width: 1;
  }

  .band-strong {
    fill: var(--cover-accent);
    stroke: none;
  }

  .band-outline {
    stroke: var(--cover-accent);
    stroke-opacity: 0.6;
  }

  .ground-fill {
    fill: url(#cover-ground-fade);
    stroke: none;
  }

  .ground-stop-top {
    stop-color: var(--cover-ground);
    stop-opacity: 0.32;
  }

  .ground-stop-bottom {
    stop-color: var(--cover-ground);
    stop-opacity: 0.06;
  }

  .ground-line {
    stroke-opacity: 0.35;
  }

  .horizon {
    stroke-width: 1.5;
    stroke-opacity: 0.9;
    stroke-dasharray: 1;
    animation: horizon-draw 1.4s 0.35s cubic-bezier(0.6, 0, 0.2, 1) both;
  }

  .ruler {
    stroke-opacity: 0.6;
    animation: xr-fade 1s 0.8s ease-out both;
  }

  .rings {
    stroke-opacity: var(--cover-line-opacity);
    transform-box: view-box;
    transform-origin: var(--head-origin);
    animation: xr-in 1.4s 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .dotted {
    stroke-dasharray: 1 7;
    stroke-linecap: round;
    stroke-width: 2;
  }

  .spin {
    transform-box: view-box;
    transform-origin: var(--head-origin);
    animation: xr-spin 90s linear infinite;
  }

  .spin-reverse {
    animation-duration: 50s;
    animation-direction: reverse;
  }

  .accent {
    stroke: var(--cover-accent);
    stroke-opacity: 1;
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  @media (max-width: 600px) {
    .ruler {
      display: none;
    }
  }
}
.avatar {
  z-index: 3;
  left: var(--avatar-shift);
  animation: avatar-in 1s 0.35s cubic-bezier(0.7, 0, 0.2, 1) both;

  [data-avatar-failed] & {
    visibility: hidden;
  }
  filter: var(--cover-avatar-filter);
  translate: 0 calc(var(--cover-scroll) * 0.08px);
}
.xr-front {
  z-index: 4;
  stroke-width: 1.5;
  translate: 0 calc(var(--cover-scroll) * 0.06px);

  .reticle {
    stroke: var(--cover-accent);
    stroke-width: 2;
    transform-box: view-box;
    transform-origin: var(--reticle-origin);
    animation: xr-lock 0.9s 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .frame {
    stroke-opacity: 0.8;
    animation: xr-fade 0.8s 0.9s ease-out both;
  }

  @media (max-width: 600px) {
    .frame {
      display: none;
    }
  }
}
.cover-name {
  position: absolute;
  z-index: 2;
  left: 4.5%;
  bottom: 8%;
  color: var(--color-text);
  --wordmark-tracking: -0.065em;
  translate: 0 calc(var(--cover-scroll) * 0.1px);

  h1 {
    margin: 0;
    font-size: clamp(56px, 10cqw, 112px);
    font-weight: 650;
    line-height: 1;
    animation: xr-rise 1s 0.75s cubic-bezier(0.2, 0.7, 0.2, 1) both;

    @media (max-width: 600px) {
      font-size: clamp(40px, 12vw, 64px);
    }
  }

  @media (max-width: 600px) {
    z-index: 5;
    inset: auto 0 0;
    padding: 48px 24px 20px;
    background: linear-gradient(transparent, var(--color-canvas) 85%);
    translate: none;
  }
}
.cover-wrap {
  position: relative;
}
// Sits in the gap below the cover so it does not shift the content after it.
.scroll-cue {
  position: absolute;
  top: 100%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 44px;
  min-height: 44px;
  margin-top: var(--space-3);
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  letter-spacing: 0.04em;
  text-decoration: none;
  translate: -50% 0;
  animation: xr-fade 0.8s 1.4s ease-out both;

  &:hover {
    color: var(--color-accent);
  }

  &:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    display: none;
  }
}
.scroll-cue-icon {
  animation: xr-bob 1.8s ease-in-out infinite;
}

@keyframes xr-spin {
  to {
    rotate: 360deg;
  }
}

@keyframes xr-in {
  from {
    opacity: 0;
    scale: 0.92;
  }
}

@keyframes xr-lock {
  from {
    opacity: 0;
    scale: 1.25;
  }
}

// Until the photos are ready, hide everything and hold every animation at its first frame.
.cover-wrap:not([data-cover-ready]) {
  .layer,
  .cover-name,
  .scroll-cue {
    opacity: 0;
  }

  * {
    animation-play-state: paused !important;
  }
}

@keyframes plate-in {
  from {
    opacity: 0;
    scale: 1.04;
  }
}

// A wipe that leans like the bands, sweeping from left to right.
@keyframes avatar-in {
  from {
    opacity: 0;
    clip-path: polygon(-20% 0, 0% 0, -20% 100%, -20% 100%);
    translate: -24px 0;
  }

  60% {
    opacity: 1;
  }

  to {
    clip-path: polygon(-20% 0, 140% 0, 120% 100%, -20% 100%);
  }
}

@keyframes band-in {
  from {
    opacity: 0;
    translate: 18px -40px;
  }
}

@keyframes horizon-draw {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes xr-fade {
  from {
    opacity: 0;
  }
}

@keyframes xr-rise {
  from {
    opacity: 0;
    translate: 0 0.2em;
  }
}

@keyframes xr-bob {
  50% {
    translate: 0 4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cover-wrap * {
    animation: none !important;
  }
}
</style>
