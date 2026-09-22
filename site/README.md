# NotifyHub 项目站点

Vue 3 + Vite 写的单页介绍站点，纯静态产物，部署到 GitHub Pages 后地址形如
`https://<用户名>.github.io/notifyhub/`。

## 本地开发

```bash
cd site
npm install
npm run dev       # 开发服务器
npm run build     # 产出 dist/
npm run preview   # 预览构建产物
```

## 部署

仓库已带 `.github/workflows/pages.yml`：推 `main` 且 `site/**` 有改动时自动构建并发布。

首次启用只需在 GitHub 仓库 **Settings → Pages → Source** 里选 **GitHub Actions**，
之后不再需要手工操作。若改用自定义域名，在 Pages 设置里填域名即可 ——
构建用的是相对路径 `base: './'`，两种访问方式都不需要重新构建。

## 结构

```
site/
├─ index.html
├─ vite.config.js
└─ src/
   ├─ App.vue
   ├─ styles.css                 # 全局变量、按钮、代码块、卡片
   ├─ data/content.js            # 页面全部文案与代码示例（改内容基本只动这里）
   ├─ utils/highlight.js         # 轻量语法高亮，不引第三方库
   └─ components/
      ├─ SiteNav.vue / SiteFooter.vue
      ├─ SiteHero.vue            # 首屏 + 终端演示
      ├─ Architecture.vue        # 客户端 → gRPC → Server → 平台
      ├─ FeatureGrid.vue
      ├─ CodeTabs.vue            # 五种语言 SDK 切换
      ├─ QuickStart.vue
      ├─ DeployCards.vue
      ├─ InstallTable.vue
      └─ CodeWindow.vue          # 带标题栏的代码窗口
```

发新版时要同步 `src/data/content.js` 里的 `VERSION` 与安装坐标。
