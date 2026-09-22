export const VERSION = '0.1.1'

export const REPO_URL = 'https://github.com/huangwenfu750/notifyhub'
export const RELEASES_URL = `${REPO_URL}/releases`
export const DOCS_URL = `${REPO_URL}/tree/main/docs`

const ICONS = {
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  waves:
    '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4"/><path d="M16.2 16.2a6 6 0 0 0 0-8.4"/><path d="M4.9 4.9a10 10 0 0 0 0 14.2"/><path d="M19.1 19.1a10 10 0 0 0 0-14.2"/>',
  sliders:
    '<path d="M4 7h10"/><path d="M18 7h2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  cube:
    '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5"/><path d="M12 12v10"/>',
}

export const features = [
  {
    icon: ICONS.globe,
    title: '多语言 SDK',
    desc: '协议为 proto3 + gRPC，官方 SDK 覆盖 Java、Python、TypeScript/JS、Go；任何支持 gRPC 的语言都能自己对接。',
    tags: ['Java', 'Python', 'TypeScript', 'Go'],
  },
  {
    icon: ICONS.bolt,
    title: 'Spring Boot 开箱即用',
    desc: '引入 notifyhub-spring-boot-starter，在 application.yml 里配好 host / port / token，注入 NotifyHubTemplate 即可推送。',
    tags: ['starter', '自动装配'],
  },
  {
    icon: ICONS.waves,
    title: '发布 / 订阅',
    desc: 'Publish 推送到平台并广播事件，Subscribe 以服务端流式实时接收；主题支持 * 与 # 通配，投递语义为至多一次。',
    tags: ['topic 通配', 'server streaming'],
  },
  {
    icon: ICONS.sliders,
    title: '推送平台即插即配',
    desc: '平台既能在 YAML 配置文件里静态声明，也能通过 Admin RPC 在运行时增删改，接入统一走 x-api-token 鉴权。',
    tags: ['YAML', 'Admin RPC', 'token'],
  },
  {
    icon: ICONS.shield,
    title: '生产化投递',
    desc: '每个平台独立令牌桶限流、指数退避重试、dedup_key 抑制告警风暴，失败到底进死信主题 deadletter。',
    tags: ['限流', '重试', '去重', '死信'],
  },
  {
    icon: ICONS.cube,
    title: '单进程，无外部依赖',
    desc: '一个进程、一份配置文件就跑起来；消息不落库、不重放，部署与排障的复杂度都压到最低。',
    tags: ['不持久化', '解压即用'],
  },
]

export const sdkTabs = [
  {
    id: 'java',
    label: 'Java',
    lang: 'java',
    install: 'implementation("io.github.huangwenfu750:sdk-java:0.1.1")',
    code: `// Java（sdks/java）
try (NotifyClient client = NotifyClient.newBuilder("localhost", 9987)
        .token("ntf_xxx").build()) {
    client.publish("alert", "部署完成", "v1.2.0 上线");
}`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'python',
    install: 'pip install notifyhub-client',
    code: `# Python（sdks/python）
with NotifyClient("localhost:9987", token="ntf_xxx") as client:
    client.publish("alert", "部署完成", "v1.2.0 上线")

sub = client.subscribe(["alert.*"], print)   # 事件实时到达
sub.cancel()                                 # 退订`,
  },
  {
    id: 'ts',
    label: 'TypeScript',
    lang: 'ts',
    install: 'npm i notifyhub-client',
    code: `// TypeScript / JS（sdks/typescript）
const client = new NotifyClient("localhost:9987", "ntf_xxx");
await client.publish("alert", "部署完成", "v1.2.0 上线");`,
  },
  {
    id: 'go',
    label: 'Go',
    lang: 'go',
    install: 'go get github.com/huangwenfu750/notifyhub/sdks/go@v0.1.1',
    code: `// Go（sdks/go）
client, _ := notifyhub.New("localhost:9987", notifyhub.WithToken("ntf_xxx"))
client.Publish(ctx, "alert", "部署完成", "v1.2.0 上线")`,
  },
  {
    id: 'spring',
    label: 'Spring Boot',
    lang: 'java',
    install: 'implementation("io.github.huangwenfu750:notifyhub-spring-boot-starter:0.1.1")',
    code: `// Spring Boot（sdks/spring-boot）
// application.yml 配好 host / port / token，直接注入 NotifyHubTemplate
notify.publish("alert", "部署完成", "v1.2.0 上线");`,
  },
]

export const quickSteps = [
  {
    n: '01',
    title: '启动服务端',
    desc: '生成 proto stub、构建发行包，复制配置模板填入机器人 webhook / secret 与 auth.tokens，然后启动。',
    lang: 'bash',
    code: `./scripts/gen-protos.sh java
gradle :server:installDist

cp config.example.yaml config.yaml   # 填入机器人 webhook / secret 与 auth.tokens

./server/build/install/server/bin/server --config config.yaml
# [main] INFO io.notifyhub.Server - NotifyHub 0.1.1 已启动，监听 0.0.0.0:9987`,
  },
  {
    n: '02',
    title: '发布一条通知',
    desc: '任选一种语言的 SDK，连上服务后按主题发布；平台按 topic 通配规则匹配并投递。',
    lang: 'python',
    code: `with NotifyClient("localhost:9987", token="ntf_xxx") as client:
    client.publish("alert", "部署完成", "v1.2.0 上线")`,
  },
  {
    n: '03',
    title: '运行时配置平台',
    desc: '不想改配置文件重启？用 Admin RPC 在运行时增删改推送平台。',
    lang: 'python',
    code: `client.upsert_platform(
    name="ding-alert", type="dingtalk",
    webhook="https://oapi.dingtalk.com/robot/send?access_token=xxx",
    secret="SECxxx", topics=["alert"],
)`,
  },
]

export const deployCards = [
  {
    title: 'Docker 运行时镜像',
    desc: '把已构建的发行包塞进 JRE 基础镜像，不在容器里编译，小内存机器的首选。',
    lang: 'bash',
    code: `./scripts/package-linux.sh --no-jre
cp build/linux/notifyhub-0.1.1-linux-x86_64-nojre.tar.gz packaging/docker/
cp config.example.yaml packaging/docker/config.yaml
cd packaging/docker && docker compose up -d --build`,
  },
  {
    title: 'Linux 发行包',
    desc: '自带 Temurin JRE 21，解压即用无需预装 Java；一键安装到 /opt/notifyhub 并注册 systemd 服务。',
    lang: 'bash',
    code: `./scripts/package-linux.sh
tar -xzf notifyhub-0.1.1-linux-x86_64.tar.gz
sudo ./notifyhub-0.1.1-linux-x86_64/install.sh
sudo systemctl start notifyhub`,
  },
  {
    title: '源码构建',
    desc: '容器或 CI 内直接跑 Gradle 从源码构建，适合每次都要验证全链路的场景。',
    lang: 'bash',
    code: `cp config.example.yaml config.yaml
docker compose up --build -d

# 也可以只跑构建，自己起进程
./scripts/gen-protos.sh java && gradle :server:installDist`,
  },
]

export const installRows = [
  { lang: 'Go', cmd: 'go get github.com/huangwenfu750/notifyhub/sdks/go@v0.1.1', note: '靠 sdks/go/v* 标签分发' },
  { lang: 'Java / Kotlin', cmd: 'implementation("io.github.huangwenfu750:sdk-java:0.1.1")', note: 'Maven Central' },
  { lang: 'Spring Boot', cmd: 'implementation("io.github.huangwenfu750:notifyhub-spring-boot-starter:0.1.1")', note: 'Maven Central' },
  { lang: 'TypeScript / JS', cmd: 'npm i notifyhub-client', note: 'npm' },
  { lang: 'Python', cmd: 'pip install notifyhub-client', note: 'PyPI' },
]

export const platforms = ['钉钉机器人', '企业微信机器人', '飞书机器人', '通用 Webhook']

export const clients = ['Java', 'Go', 'Python', 'JS / TS', 'Spring Boot']
