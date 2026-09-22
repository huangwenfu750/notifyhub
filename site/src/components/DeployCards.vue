<script setup>
import CodeWindow from './CodeWindow.vue'
import { deployCards } from '../data/content.js'
</script>

<template>
  <section id="deploy" class="section">
    <div class="container">
      <div class="section-head" data-section-head>
        <span class="eyebrow">部署</span>
        <h2>三种形态，任选其一</h2>
        <p>
          都是同一个进程。差别只在于你把构建放在本地、容器还是 CI 里。
        </p>
      </div>

      <div class="grid" data-batch>
        <article v-for="d in deployCards" :key="d.title" class="dep">
          <h3>{{ d.title }}</h3>
          <p class="desc">{{ d.desc }}</p>
          <CodeWindow :code="d.code" :lang="d.lang" />
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  align-items: start;
}

.dep {
  padding: 24px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--panel), var(--bg-soft));
}

h3 {
  font-size: 17px;
}

.desc {
  margin: 10px 0 16px;
  font-size: 14.5px;
  color: var(--muted);
}

@media (max-width: 940px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
