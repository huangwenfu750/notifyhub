<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Leafer, Ellipse, Line, Text, Group } from 'leafer-ui'
import { t, locale } from '../i18n/index.js'

const root = ref(null)
let leafer = null
let rafId = null
let titleNode = null
let tagsNode = null
const dots = []
const DOTS_N = 14

function init() {
  const el = root.value
  if (!el) return
  const parent = el.parentElement
  const width = parent?.clientWidth || window.innerWidth
  const height = 220

  leafer = new Leafer({
    view: el,
    width,
    height,
    wheel: false,
    hittable: false,
  })

  // 背景横线（淡淡的）
  const gridGroup = new Group()
  for (let i = 0; i < 8; i++) {
    gridGroup.add(
      new Line({
        points: [0, 28 + i * 24, width, 28 + i * 24],
        stroke: 'rgba(255,255,255,0.04)',
        strokeWidth: 1,
      })
    )
  }
  leafer.add(gridGroup)

  // 三个同心圆环
  leafer.add(
    new Ellipse({
      x: width * 0.18,
      y: 110,
      width: 130,
      height: 130,
      stroke: 'rgba(65, 209, 165, 0.4)',
      strokeWidth: 1.2,
      fill: 'transparent',
    })
  )
  leafer.add(
    new Ellipse({
      x: width * 0.18 + 25,
      y: 110 + 25,
      width: 80,
      height: 80,
      stroke: 'rgba(91, 141, 239, 0.5)',
      strokeWidth: 1.2,
      fill: 'transparent',
    })
  )

  // 标签（语言切换时只更新文本，不重建画布）
  titleNode = new Text({
    x: 22,
    y: 14,
    fill: 'rgba(65, 209, 165, 0.7)',
    text: t('decor.title'),
    fontSize: 12,
  })
  leafer.add(titleNode)

  // 流动的小圆点（消息粒子）
  for (let i = 0; i < DOTS_N; i++) {
    const isBlue = i % 3 === 0
    const dot = new Ellipse({
      x: width * 0.42 + i * (width * 0.55 / DOTS_N),
      y: 96 + Math.sin(i * 0.7) * 26,
      width: 8,
      height: 8,
      fill: isBlue ? '#5b8def' : '#41d1a5',
      opacity: 0.85,
    })
    leafer.add(dot)
    dots.push({ node: dot, phase: Math.random() * Math.PI * 2 })
  }

  // 右侧标签（语言切换时只更新文本，不重建画布）
  tagsNode = new Text({
    x: width - 320,
    y: 14,
    fill: 'rgba(157, 196, 255, 0.55)',
    text: t('decor.tags'),
    fontSize: 12,
  })
  leafer.add(tagsNode)
}

function tick(now) {
  rafId = requestAnimationFrame(tick)
  if (!leafer || !dots.length) return
  const time = now * 0.001
  dots.forEach((d, i) => {
    const baseX = parseFloat(d.node.x)
    const baseY = 96
    d.node.x = baseX + Math.sin(time + d.phase) * 1.2
    d.node.y = baseY + Math.sin(time * 0.9 + d.phase) * 14
    d.node.opacity = 0.4 + 0.4 * (0.5 + 0.5 * Math.sin(time * 0.7 + d.phase))
  })
}

function onResize() {
  if (!leafer || !root.value) return
  const width = root.value.parentElement?.clientWidth || window.innerWidth
  leafer.width = width
  if (typeof leafer.forceRender === 'function') leafer.forceRender()
}

onMounted(() => {
  init()
  rafId = requestAnimationFrame(tick)
  window.addEventListener('resize', onResize)
})

// 切语言：canvas 里两段文字原地换掉，不重建画布
watch(locale, () => {
  if (titleNode) titleNode.text = t('decor.title')
  if (tagsNode) tagsNode.text = t('decor.tags')
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', onResize)
  leafer?.destroy?.()
})
</script>

<template>
  <div ref="root" class="decor" aria-hidden="true"></div>
</template>

<style scoped>
.decor {
  position: relative;
  width: 100%;
  height: 220px;
  margin-top: -40px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  background: linear-gradient(180deg, transparent, rgba(91, 141, 239, 0.04), transparent);
  overflow: hidden;
}

.decor :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>