<script setup>
import { clients, platforms } from '../data/content.js'

const rpcs = [
  { name: 'Publish', desc: '推送到平台并广播事件' },
  { name: 'Subscribe', desc: '服务端流式接收订阅事件' },
  { name: 'Admin', desc: '运行时配置平台' },
]

const internals = ['队列', '重试', '限流', '去重', '死信']
</script>

<template>
  <section id="architecture" class="section">
    <div class="container">
      <div class="section-head" data-section-head>
        <span class="eyebrow">架构</span>
        <h2>一个进程，把消息从任意客户端送到任意平台</h2>
        <p>
          客户端只用 gRPC 说一件事：往某个 topic 发一条通知。路由、限流、重试、去重和平台签名都在服务端完成。
        </p>
      </div>

      <div class="diagram">
        <div class="col" data-arch-side="left">
          <div class="col-title">客户端 SDK</div>
          <div class="nodes">
            <span v-for="c in clients" :key="c" class="node">{{ c }}</span>
          </div>
        </div>

        <div class="arrow">
          <span class="line"></span>
          <span class="tag mono">gRPC · x-api-token</span>
          <span class="line"></span>
        </div>

        <div class="col server" data-server-glow>
          <div class="col-title">NotifyHub Server</div>
          <div class="rpcs">
            <div v-for="r in rpcs" :key="r.name" class="rpc">
              <span class="rpc-name mono">{{ r.name }}</span>
              <span class="rpc-desc">{{ r.desc }}</span>
            </div>
          </div>
          <div class="internals">
            <span v-for="i in internals" :key="i">{{ i }}</span>
          </div>
        </div>

        <div class="arrow">
          <span class="line"></span>
          <span class="tag mono">topic 通配</span>
          <span class="line"></span>
        </div>

        <div class="col" data-arch-side="right">
          <div class="col-title">推送平台</div>
          <div class="nodes">
            <span v-for="p in platforms" :key="p" class="node accent">{{ p }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.diagram {
  display: grid;
  grid-template-columns: 1fr 130px 1.35fr 130px 1fr;
  align-items: stretch;
  gap: 0;
  padding: 26px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: linear-gradient(180deg, var(--panel), var(--bg-soft));
}

.col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.col-title {
  font-size: 12.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted-2);
}

.nodes {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.node {
  padding: 9px 13px;
  border-radius: 9px;
  font-size: 13.5px;
  color: var(--muted);
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.03);
}

.node.accent {
  color: var(--brand);
  border-color: rgba(65, 209, 165, 0.28);
  background: rgba(65, 209, 165, 0.07);
}

.server {
  padding: 14px;
  border-radius: 12px;
  border: 1px solid rgba(91, 141, 239, 0.3);
  background: rgba(91, 141, 239, 0.07);
}

.rpcs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rpc {
  display: flex;
  flex-direction: column;
  padding: 9px 12px;
  border-radius: 9px;
  background: rgba(8, 13, 26, 0.55);
  border: 1px solid var(--border);
}

.rpc-name {
  font-size: 13px;
  color: #9dc4ff;
}

.rpc-desc {
  font-size: 12.5px;
  color: var(--muted-2);
}

.internals {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 12px;
}

.internals span {
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 999px;
  color: var(--muted);
  border: 1px dashed var(--border-strong);
}

.arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 8px;
}

.arrow .line {
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--border-strong));
}

.arrow .line:last-child {
  background: linear-gradient(90deg, var(--border-strong), transparent);
}

.tag {
  font-size: 11.5px;
  color: var(--muted-2);
  white-space: nowrap;
}

@media (max-width: 940px) {
  .diagram {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .arrow {
    flex-direction: row;
    padding: 6px 0;
  }
  .arrow .line {
    height: 1px;
    width: 40px;
  }
}
</style>
