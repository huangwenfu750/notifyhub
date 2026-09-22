<script setup>
import { features } from '../data/content.js'
</script>

<template>
  <section id="features" class="section">
    <div class="container">
      <div class="section-head" data-section-head>
        <span class="eyebrow">特性</span>
        <h2>为「把告警发出去」这一件事做扎实</h2>
        <p>
          不引入消息队列、不依赖数据库、不需要注册中心。能力集中在投递链路本身：路由、限流、重试、去重与死信。
        </p>
      </div>

      <div class="grid" data-batch>
        <article v-for="f in features" :key="f.title" class="feat">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" v-html="f.icon"></svg>
          <h3>{{ f.title }}</h3>
          <p>{{ f.desc }}</p>
          <div class="tags">
            <span v-for="t in f.tags" :key="t">{{ t }}</span>
          </div>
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
}

.feat {
  padding: 26px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--panel), var(--bg-soft));
  transition: border-color 0.18s ease, transform 0.18s ease;
}

.feat:hover {
  border-color: rgba(65, 209, 165, 0.38);
  transform: translateY(-2px);
}

.icon {
  width: 26px;
  height: 26px;
  color: var(--brand);
  margin-bottom: 16px;
}

h3 {
  font-size: 17px;
  font-weight: 600;
}

p {
  margin-top: 10px;
  font-size: 14.5px;
  color: var(--muted);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 16px;
}

.tags span {
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 3px 9px;
  border-radius: 6px;
  color: var(--muted-2);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border);
}

@media (max-width: 940px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
