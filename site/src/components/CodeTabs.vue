<script setup>
import { computed, ref } from 'vue'
import CodeWindow from './CodeWindow.vue'
import { sdkTabs } from '../data/content.js'

const active = ref(sdkTabs[0].id)
const current = computed(() => sdkTabs.find((t) => t.id === active.value))
</script>

<template>
  <section id="sdk" class="section">
    <div class="container">
      <div class="section-head" data-section-head>
        <span class="eyebrow">SDK</span>
        <h2>五种语言，一套调用</h2>
        <p>
          语义完全一致：连上服务、按 topic 发布、按需订阅。下面每段代码都能直接跑，只改地址和 token。
        </p>
      </div>

      <div class="tabs" data-stagger-list>
        <button
          v-for="t in sdkTabs"
          :key="t.id"
          class="tab"
          :class="{ on: active === t.id }"
          @click="active = t.id"
        >
          {{ t.label }}
        </button>
      </div>

      <div class="panel" data-batch>
        <div class="install">
          <span class="install-label">安装</span>
          <code class="mono">{{ current.install }}</code>
        </div>
        <CodeWindow :title="`${current.label} · publish`" :code="current.code" :lang="current.lang" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
  width: fit-content;
  max-width: 100%;
}

.tab {
  border: 0;
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}

.tab:hover {
  color: var(--text);
}

.tab.on {
  color: var(--brand-ink);
  background: linear-gradient(120deg, var(--brand), #35b3ff);
  font-weight: 600;
}

.panel {
  margin-top: 18px;
}

.install {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.install-label {
  font-size: 12.5px;
  color: var(--muted-2);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.install code {
  font-size: 13.5px;
  color: #a9f5dc;
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(65, 209, 165, 0.08);
  border: 1px solid rgba(65, 209, 165, 0.22);
  overflow-x: auto;
  max-width: 100%;
}
</style>
