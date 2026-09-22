<script setup>
import { defineAsyncComponent } from 'vue'
import CodeWindow from './CodeWindow.vue'
import { VERSION, REPO_URL, platforms } from '../data/content.js'

// Three.js 体积大，单独拆 chunk，首屏文字先渲染，canvas 随后补上
const HeroCanvas = defineAsyncComponent(() => import('./HeroCanvas.vue'))

const term = `$ ./server/build/install/server/bin/server --config config.yaml
[main] INFO io.notifyhub.Server - NotifyHub ${VERSION} 已启动，监听 0.0.0.0:9987

$ client.publish("alert", "部署完成", "v1.2.0 上线")
  -> topic "alert" 命中 3 个平台
  -> ding-alert   ok   128ms
  -> wecom-ops    ok   96ms
  -> feishu-oncall queued (令牌桶等待 40ms)

$ client.subscribe(["alert.*"], handler)
  <- event alert.deploy  {"title":"部署完成"}`
</script>

<template>
  <section id="top" class="hero">
    <HeroCanvas />
    <div class="glow" aria-hidden="true"></div>
    <div class="grid-bg" aria-hidden="true"></div>

    <div class="container hero-inner">
      <div class="copy" data-hero>
        <div class="badges" data-hero-stagger>
          <span class="badge">v{{ VERSION }}</span>
          <span class="badge">MIT</span>
          <span class="badge">proto3 + gRPC</span>
        </div>

        <h1>多语言通知推送服务</h1>

        <p class="lead">
          单进程部署，任意语言客户端通过 gRPC 接入；把通知推送到钉钉 / 企业微信 / 飞书 /
          任意 Webhook，同时支持基于主题通配符的事件订阅。推送平台既能在 YAML
          配置文件里声明，也能用代码在运行时配置。
        </p>

        <div class="actions">
          <a class="btn btn-primary" href="#start">快速开始</a>
          <a class="btn btn-ghost" :href="REPO_URL" target="_blank" rel="noopener">
            在 GitHub 查看
          </a>
        </div>

        <div class="platforms" data-hero-stagger>
          <span class="label">投递到</span>
          <span v-for="p in platforms" :key="p" class="chip">{{ p }}</span>
        </div>
      </div>

      <div class="visual" data-hero-terminal>
        <CodeWindow title="terminal — notifyhub" :code="term" lang="bash" typing />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 76px 0 96px;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(180deg, #0b1020 0%, #0e1528 100%);
  scroll-margin-top: -76px;
}

.glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(760px 380px at 78% -6%, rgba(65, 209, 165, 0.16), transparent 70%),
    radial-gradient(680px 340px at 8% -2%, rgba(91, 141, 239, 0.18), transparent 70%);
  pointer-events: none;
  z-index: 1;
}

.grid-bg {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 46px 46px;
  mask-image: radial-gradient(900px 460px at 50% 0%, #000 40%, transparent 100%);
  pointer-events: none;
  z-index: 2;
}

.hero-inner {
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 56px;
  align-items: center;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.badge {
  font-family: var(--font-mono);
  font-size: 12.5px;
  padding: 4px 11px;
  border-radius: 999px;
  color: var(--brand);
  border: 1px solid rgba(65, 209, 165, 0.35);
  background: rgba(65, 209, 165, 0.08);
}

h1 {
  font-size: clamp(34px, 5.2vw, 56px);
  letter-spacing: -0.03em;
  background: linear-gradient(96deg, #ffffff 20%, #a9f5dc 60%, #9dc4ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.lead {
  margin-top: 20px;
  max-width: 620px;
  font-size: 17px;
  color: var(--muted);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}

.platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 30px;
}

.label {
  font-size: 13px;
  color: var(--muted-2);
  margin-right: 4px;
}

.chip {
  font-size: 13px;
  padding: 5px 12px;
  border-radius: 8px;
  color: var(--muted);
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
  transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease;
  animation: chipFloat 4.4s ease-in-out infinite;
}

.chip:nth-child(2) {
  animation-delay: 0.2s;
}
.chip:nth-child(3) {
  animation-delay: 0.6s;
}
.chip:nth-child(4) {
  animation-delay: 1.0s;
}

.chip:hover {
  color: var(--brand);
  border-color: rgba(65, 209, 165, 0.4);
  background: rgba(65, 209, 165, 0.08);
}

@keyframes chipFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .chip {
    animation: none;
  }
}

@media (max-width: 900px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  .hero {
    padding: 56px 0 72px;
  }
}
</style>
