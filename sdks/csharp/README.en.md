# NotifyHub C# SDK

> 中文: [README.md](README.md)

.NET client built on `Grpc.Net.Client` + `Grpc.Tools`. The NuGet package ships a compiled
assembly (stubs are generated at SDK build time by `Grpc.Tools`), so `dotnet add package`
is all you need — no code-generation step. The `proto/notify/v1/notify.proto` copy in the
repo is only used to build this SDK and to verify contract consistency in CI.

Requires .NET 8.0 or later.

## Install

```bash
dotnet add package NotifyHub.Client
```

## Usage

```csharp
using NotifyHub.Sdk;
using V1 = Notify.V1;   // gRPC-generated message types

using var client = new NotifyClient("localhost:9987", token: "ntf_xxx");

// 1) Health check (no auth required)
var pong = await client.PingAsync();
Console.WriteLine($"version={pong.Version}, uptime={pong.UptimeSeconds}s");

// 2) Publish
var ack = await client.PublishAsync("alert", "Deploy finished", "v1.2.0 released",
    new PublishOptions
    {
        Params = new Dictionary<string, string> { ["env"] = "prod" },
        DedupKey = "deploy-v1.2.0",
    });
Console.WriteLine($"accepted={ack.Accepted}, event={ack.EventId}");

// 3) Batch publish (duplex stream): one bad request does not abort the stream
var acks = await client.PublishBatchAsync(new[]
{
    new V1.PublishRequest { Topic = "alert.db", Title = "Disk alert" },
    new V1.PublishRequest { Title = "invalid request without topic" },
});
foreach (var a in acks)
{
    Console.WriteLine($"accepted={a.Accepted}, error={a.Error}");
}

// 4) Subscribe (wildcards "alert.*", "logs.#"); exit the loop or cancel the token to stop
using var cts = new CancellationTokenSource();
await foreach (var ev in client.SubscribeAsync(new[] { "alert.*" }, cts.Token))
{
    Console.WriteLine($"received: {ev.Topic} / {ev.Title}");
    break;
}

// 5) Configure a platform in code (runtime only; re-register or use config file after restart)
await client.UpsertPlatformAsync("ding-alert", "dingtalk",
    "https://oapi.dingtalk.com/robot/send?access_token=xxx",
    secret: "SECxxx", topics: new[] { "alert" });
var platforms = await client.ListPlatformsAsync();
await client.RemovePlatformAsync("ding-alert");
```

`NotifyClient` implements `IDisposable`: `using var` closes the underlying `GrpcChannel`
when the scope exits.

## Connection options

```csharp
// target may include a scheme; without one it uses http (useTls: true for https)
var client = new NotifyClient(
    "notify.example.com:9987",
    token: "ntf_xxx",
    useTls: true,
    timeout: TimeSpan.FromSeconds(5));
```

| Parameter | Default | Description |
|---|---|---|
| `token` | `null` | One of the server's `auth.tokens`; when set, every call carries `x-api-token` metadata |
| `useTls` | `false` | Chooses http vs https when target has no scheme |
| `timeout` | 10s | Per-call timeout; subscriptions are long-lived streams and are not affected |

## API

| Method | Description |
|---|---|
| `PingAsync()` | Health check (no auth required) |
| `PublishAsync(topic, title, content, options)` | Publish, returns `PublishAck` |
| `PublishAsync(PublishRequest)` | Publish a full message |
| `PublishBatchAsync(IEnumerable<PublishRequest>)` | Batched duplex-stream publish, ordered acks |
| `SubscribeAsync(IEnumerable<string>)` | Server-streaming subscription, returns `IAsyncEnumerable<Event>` |
| `UpsertPlatformAsync(...)` | Register/update a platform (convenience overload or `PlatformConfig`) |
| `ListPlatformsAsync()` | List all platforms |
| `RemovePlatformAsync(name)` | Remove a platform |

Message types (`PublishAck` / `Event` / `PlatformConfig` / `PublishRequest`, etc.) are the
`Grpc.Tools`-generated types in the `Notify.V1` namespace — the thin wrapper only handles
the connection, token injection and streaming APIs.

## Build locally

```bash
cd sdks/csharp
dotnet build -c Release
dotnet pack -c Release -o ../../build/nuget   # produces NotifyHub.Client.<ver>.nupkg
```

After changing the proto, sync the bundled copy and verify:

```bash
cp proto/notify/v1/notify.proto sdks/csharp/proto/notify/v1/notify.proto
```
