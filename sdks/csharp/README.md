# NotifyHub C# SDK

> English: [README.en.md](README.en.md)

.NET 客户端，基于 `Grpc.Net.Client` + `Grpc.Tools`。NuGet 包里是编译好的程序集（stub 在 SDK
构建时由 `Grpc.Tools` 自动生成），`dotnet add package` 后直接用，无需代码生成步骤。
仓库内的 `proto/notify/v1/notify.proto` 副本只用于构建本 SDK 与 CI 校验契约一致性。

要求 .NET 8.0 或更高版本。

## 安装

```bash
dotnet add package NotifyHub.Client
```

## 用法

```csharp
using NotifyHub.Sdk;
using V1 = Notify.V1;   // gRPC 生成的消息类型

using var client = new NotifyClient("localhost:9987", token: "ntf_xxx");

// 1) 健康检查（免鉴权）
var pong = await client.PingAsync();
Console.WriteLine($"version={pong.Version}, uptime={pong.UptimeSeconds}s");

// 2) 发布
var ack = await client.PublishAsync("alert", "部署完成", "v1.2.0 上线",
    new PublishOptions
    {
        Params = new Dictionary<string, string> { ["env"] = "prod" },
        DedupKey = "deploy-v1.2.0",
    });
Console.WriteLine($"accepted={ack.Accepted}, event={ack.EventId}");

// 3) 批量发布（双向流）：单条失败不中断流，失败回执带 Error
var acks = await client.PublishBatchAsync(new[]
{
    new V1.PublishRequest { Topic = "alert.db", Title = "磁盘告警" },
    new V1.PublishRequest { Title = "缺 topic 的非法请求" },
});
foreach (var a in acks)
{
    Console.WriteLine($"accepted={a.Accepted}, error={a.Error}");
}

// 4) 订阅（支持通配符 "alert.*"、"logs.#"）；退出 foreach 或取消 token 即退订
using var cts = new CancellationTokenSource();
await foreach (var ev in client.SubscribeAsync(new[] { "alert.*" }, cts.Token))
{
    Console.WriteLine($"收到: {ev.Topic} / {ev.Title}");
    break;
}

// 5) 用代码配置推送平台（运行时生效，重启后需重新注册或写入配置文件）
await client.UpsertPlatformAsync("ding-alert", "dingtalk",
    "https://oapi.dingtalk.com/robot/send?access_token=xxx",
    secret: "SECxxx", topics: new[] { "alert" });
var platforms = await client.ListPlatformsAsync();
await client.RemovePlatformAsync("ding-alert");
```

`NotifyClient` 实现 `IDisposable`：`using var` 退出作用域时关闭底层 `GrpcChannel`。

## 连接选项

```csharp
// target 可带 scheme；不带时用 http（useTls: true 则为 https）
var client = new NotifyClient(
    "notify.example.com:9987",
    token: "ntf_xxx",
    useTls: true,
    timeout: TimeSpan.FromSeconds(5));
```

| 参数 | 默认值 | 说明 |
|---|---|---|
| `token` | `null` | 服务端 `auth.tokens` 中的一项；非 null 时每次调用都带 `x-api-token` metadata |
| `useTls` | `false` | target 不带 scheme 时决定用 http 还是 https |
| `timeout` | 10 秒 | 单次调用超时；订阅是长流，不受此限制 |

## API

| 方法 | 说明 |
|---|---|
| `PingAsync()` | 健康检查（免鉴权） |
| `PublishAsync(topic, title, content, options)` | 发布，返回 `PublishAck` |
| `PublishAsync(PublishRequest)` | 发布完整消息 |
| `PublishBatchAsync(IEnumerable<PublishRequest>)` | 双向流批量发布，返回按序回执 |
| `SubscribeAsync(IEnumerable<string>)` | 服务端流订阅，返回 `IAsyncEnumerable<Event>` |
| `UpsertPlatformAsync(...)` | 注册/更新平台（便捷重载 或 传 `PlatformConfig`） |
| `ListPlatformsAsync()` | 列出全部平台 |
| `RemovePlatformAsync(name)` | 移除平台 |

消息类型（`PublishAck` / `Event` / `PlatformConfig` / `PublishRequest` 等）直接复用
`Notify.V1` 命名空间下由 `Grpc.Tools` 生成的类型——薄封装只负责连接、token 注入与流式 API。

## 本地构建

```bash
cd sdks/csharp
dotnet build -c Release
dotnet pack -c Release -o ../../build/nuget   # 产出 NotifyHub.Client.<ver>.nupkg
```

改了 proto 后，同步副本再校验：

```bash
cp proto/notify/v1/notify.proto sdks/csharp/proto/notify/v1/notify.proto
```
