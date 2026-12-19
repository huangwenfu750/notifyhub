using System.Runtime.CompilerServices;
using Grpc.Core;
using Grpc.Net.Client;
using V1 = Notify.V1;
using GrpcNotifyClient = Notify.V1.Notify.NotifyClient;

namespace NotifyHub.Sdk;

/// <summary>发布通知时的可选参数。</summary>
public sealed class PublishOptions
{
    /// <summary>模板变量（对应 proto 的 params 字段）。</summary>
    public IDictionary<string, string>? Params { get; init; }

    /// <summary>显式指定目标平台名，覆盖按 topic 的路由规则。</summary>
    public IEnumerable<string>? Platforms { get; init; }

    /// <summary>去重键：窗口期内携带相同 key 的发布不会被投递。</summary>
    public string DedupKey { get; init; } = "";

    /// <summary>不广播给在线订阅者。</summary>
    public bool SkipSubscribers { get; init; }

    /// <summary>不推送到外部平台。</summary>
    public bool SkipPlatforms { get; init; }
}

/// <summary>
/// NotifyHub gRPC 客户端薄封装。线程安全，可在多线程间共享。
/// </summary>
/// <remarks>
/// token 通过 gRPC metadata <c>x-api-token</c> 注入，底层就是 proto 里的 6 个方法。
/// 消息类型（PublishAck / Event / PlatformConfig 等）直接使用 <c>Notify.V1</c> 命名空间下
/// Grpc.Tools 生成的类型。
/// </remarks>
public sealed class NotifyClient : IDisposable
{
    private readonly GrpcChannel _channel;
    private readonly GrpcNotifyClient _stub;
    private readonly string? _token;
    private readonly TimeSpan _timeout;

    /// <summary>
    /// 建立连接。
    /// </summary>
    /// <param name="target">形如 "localhost:9987"；也可带 scheme，如 "http://localhost:9987"。</param>
    /// <param name="token">服务端 auth.tokens 中的一项；为 null 时不注入 metadata。</param>
    /// <param name="useTls">target 不带 scheme 时，true 用 https，false（默认）用 http。</param>
    /// <param name="timeout">单次调用超时，默认 10 秒；订阅是长流，不受此限制。</param>
    public NotifyClient(string target, string? token = null, bool useTls = false, TimeSpan? timeout = null)
    {
        if (string.IsNullOrWhiteSpace(target))
        {
            throw new ArgumentException("target 不能为空", nameof(target));
        }

        var address = target.Contains("://", StringComparison.Ordinal)
            ? target
            : (useTls ? "https://" : "http://") + target;

        _channel = GrpcChannel.ForAddress(address);
        _stub = new GrpcNotifyClient(_channel);
        _token = token;
        _timeout = timeout ?? TimeSpan.FromSeconds(10);
    }

    private DateTime Deadline => DateTime.UtcNow.Add(_timeout);

    private Metadata NewHeaders()
    {
        var md = new Metadata();
        if (!string.IsNullOrEmpty(_token))
        {
            md.Add("x-api-token", _token);
        }
        return md;
    }

    // ---------- 发布 ----------

    /// <summary>发布一条通知（快捷方法）。</summary>
    public Task<V1.PublishAck> PublishAsync(
        string topic, string title, string content = "",
        PublishOptions? options = null, CancellationToken cancellationToken = default)
    {
        var req = new V1.PublishRequest { Topic = topic, Title = title, Content = content };
        if (options is not null)
        {
            if (options.Params is not null)
            {
                foreach (var kv in options.Params)
                {
                    req.Params[kv.Key] = kv.Value;
                }
            }
            if (options.Platforms is not null)
            {
                req.Platforms.AddRange(options.Platforms);
            }
            req.Options = new V1.Options
            {
                DedupKey = options.DedupKey,
                SkipSubscribers = options.SkipSubscribers,
                SkipPlatforms = options.SkipPlatforms,
            };
        }
        return PublishAsync(req, cancellationToken);
    }

    /// <summary>发布完整消息（含 params、显式平台、dedup_key 等）。</summary>
    public Task<V1.PublishAck> PublishAsync(
        V1.PublishRequest request, CancellationToken cancellationToken = default)
        => _stub.PublishAsync(request, NewHeaders(), Deadline, cancellationToken).ResponseAsync;

    /// <summary>
    /// 批量发布（双向流）：一次性发送并收集全部回执。
    /// 单条失败（topic 为空、平台不存在）不中断流，对应回执的 Accepted=false 且带 Error。
    /// </summary>
    public async Task<IReadOnlyList<V1.PublishAck>> PublishBatchAsync(
        IEnumerable<V1.PublishRequest> requests, CancellationToken cancellationToken = default)
    {
        using var call = _stub.PublishStream(NewHeaders(), Deadline, cancellationToken);
        foreach (var req in requests)
        {
            await call.RequestStream.WriteAsync(req, cancellationToken).ConfigureAwait(false);
        }
        await call.RequestStream.CompleteAsync().ConfigureAwait(false);

        var acks = new List<V1.PublishAck>();
        while (await call.ResponseStream.MoveNext(cancellationToken).ConfigureAwait(false))
        {
            acks.Add(call.ResponseStream.Current);
        }
        return acks;
    }

    // ---------- 订阅 ----------

    /// <summary>
    /// 订阅主题（支持通配符 "alert.*"、"logs.#"）。
    /// 用 <c>await foreach</c> 消费事件；退出循环或取消 token 即退订。
    /// </summary>
    public async IAsyncEnumerable<V1.Event> SubscribeAsync(
        IEnumerable<string> topics,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var request = new V1.SubscribeRequest();
        request.Topics.AddRange(topics);

        using var call = _stub.Subscribe(request, NewHeaders(), cancellationToken: cancellationToken);
        await foreach (var ev in call.ResponseStream.ReadAllAsync(cancellationToken).ConfigureAwait(false))
        {
            yield return ev;
        }
    }

    // ---------- Admin（代码配置推送平台） ----------

    /// <summary>注册/更新推送平台（运行时生效，重启后需重新注册或写入配置文件）。</summary>
    public Task<V1.PlatformConfig> UpsertPlatformAsync(
        V1.PlatformConfig config, CancellationToken cancellationToken = default)
        => _stub.UpsertPlatformAsync(config, NewHeaders(), Deadline, cancellationToken).ResponseAsync;

    /// <summary>用代码注册/更新推送平台的便捷重载。</summary>
    public Task<V1.PlatformConfig> UpsertPlatformAsync(
        string name, string type, string webhook,
        string secret = "", IEnumerable<string>? topics = null,
        string template = "", IEnumerable<string>? atMobiles = null,
        IDictionary<string, string>? extra = null,
        int rateLimitQps = 0, CancellationToken cancellationToken = default)
    {
        var cfg = new V1.PlatformConfig
        {
            Name = name,
            Type = type,
            Webhook = webhook,
            Secret = secret,
            Template = template,
            RateLimitQps = rateLimitQps,
        };
        if (topics is not null)
        {
            cfg.Topics.AddRange(topics);
        }
        else
        {
            cfg.Topics.Add("*");
        }
        if (atMobiles is not null)
        {
            cfg.AtMobiles.AddRange(atMobiles);
        }
        if (extra is not null)
        {
            foreach (var kv in extra)
            {
                cfg.Extra[kv.Key] = kv.Value;
            }
        }
        return UpsertPlatformAsync(cfg, cancellationToken);
    }

    /// <summary>列出当前全部平台。</summary>
    public Task<V1.PlatformList> ListPlatformsAsync(CancellationToken cancellationToken = default)
        => _stub.ListPlatformsAsync(new V1.Empty(), NewHeaders(), Deadline, cancellationToken).ResponseAsync;

    /// <summary>移除平台。</summary>
    public Task RemovePlatformAsync(string name, CancellationToken cancellationToken = default)
        => _stub.RemovePlatformAsync(new V1.PlatformRef { Name = name }, NewHeaders(), Deadline, cancellationToken).ResponseAsync;

    /// <summary>健康检查（免鉴权）。</summary>
    public Task<V1.Pong> PingAsync(CancellationToken cancellationToken = default)
        => _stub.PingAsync(new V1.Empty(), NewHeaders(), Deadline, cancellationToken).ResponseAsync;

    /// <summary>关闭连接。</summary>
    public void Dispose() => _channel.Dispose();
}
