<script setup>
import { computed } from 'vue'
import { highlight } from '../utils/highlight.js'

const props = defineProps({
  title: { type: String, default: '' },
  code: { type: String, required: true },
  lang: { type: String, default: 'bash' },
})

const html = computed(() => highlight(props.code, props.lang))
</script>

<template>
  <div class="window">
    <div class="bar">
      <span class="dots">
        <i /><i /><i />
      </span>
      <span class="title mono">{{ title }}</span>
    </div>
    <pre class="code"><code v-html="html"></code></pre>
  </div>
</template>

<style scoped>
.window {
  background: #0d1427;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.45);
}

.bar {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 38px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid var(--border);
}

.dots {
  display: inline-flex;
  gap: 6px;
}

.dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #2c3a5c;
}

.title {
  font-size: 12.5px;
  color: var(--muted-2);
}

.code {
  border: 0;
  border-radius: 0;
  background: transparent;
  padding: 18px 20px;
}
</style>
