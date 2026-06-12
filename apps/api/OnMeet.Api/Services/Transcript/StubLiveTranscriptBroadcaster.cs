using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using OnMeet.Api.Hubs;
using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Transcript;

public sealed class StubLiveTranscriptBroadcaster(
    IHubContext<MeetTranscriptHub> hub,
    IServiceScopeFactory scopeFactory,
    ILogger<StubLiveTranscriptBroadcaster> logger) : ILiveTranscriptBroadcaster
{
    private static readonly (string Speaker, string Text)[] StubLines =
    [
        ("Ana García", "Empecemos revisando el backlog del Q2."),
        ("Carlos Ruiz", "El lanzamiento queda para el viernes si QA aprueba."),
        ("Elena Martín", "Necesito el brief de marketing antes del miércoles."),
        ("María López", "¿Tenemos capacidad en diseño para el branding móvil?"),
        ("Jorge Pérez", "Propongo daily standup a las 9:00 AM."),
        ("Laura Sánchez", "Revisemos la integración IA en la fase beta."),
    ];

    private readonly ConcurrentDictionary<Guid, SessionState> _sessions = new();

    public async Task StartAsync(Guid meetId, CancellationToken cancellationToken = default)
    {
        await StopAsync(meetId, cancellationToken);

        var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        _sessions[meetId] = new SessionState(cts, Task.Run(() => RunLoopAsync(meetId, cts.Token), cts.Token));

        await hub.Clients.Group(meetId.ToString())
            .SendAsync("SttConnectionChanged", new { status = "connected" }, cancellationToken);
    }

    public async Task PauseAsync(Guid meetId, CancellationToken cancellationToken = default)
    {
        if (_sessions.TryRemove(meetId, out var session))
        {
            await session.Cts.CancelAsync();
            try { await session.Task; } catch (OperationCanceledException) { }
        }

        await hub.Clients.Group(meetId.ToString())
            .SendAsync("SttConnectionChanged", new { status = "reconnecting" }, cancellationToken);
    }

    public async Task StopAsync(Guid meetId, CancellationToken cancellationToken = default)
    {
        if (_sessions.TryRemove(meetId, out var session))
        {
            await session.Cts.CancelAsync();
            try { await session.Task; } catch (OperationCanceledException) { }
        }

        await hub.Clients.Group(meetId.ToString())
            .SendAsync("SttConnectionChanged", new { status = "disconnected" }, cancellationToken);
    }

    private async Task RunLoopAsync(Guid meetId, CancellationToken cancellationToken)
    {
        var startMs = 0;
        for (var i = 0; i < StubLines.Length; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();
            await Task.Delay(2000, cancellationToken);

            var (speaker, text) = StubLines[i];
            var segmentId = Guid.NewGuid();
            var endMs = startMs + 5000;

            using (var scope = scopeFactory.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<OnMeetDbContext>();
                var transcript = await db.Transcripts
                    .FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);

                if (transcript is null || transcript.Status != TranscriptStatus.Live)
                    return;

                db.TranscriptSegments.Add(new TranscriptSegmentEntity
                {
                    Id = segmentId,
                    TranscriptId = transcript.Id,
                    SpeakerLabel = speaker,
                    Content = text,
                    StartMs = startMs,
                    EndMs = endMs,
                    CreatedAt = DateTimeOffset.UtcNow,
                });
                await db.SaveChangesAsync(cancellationToken);
            }

            var dto = new TranscriptSegmentDto(segmentId, Guid.Empty, speaker, text, startMs, endMs, 0.95f);
            await hub.Clients.Group(meetId.ToString()).SendAsync("SegmentReceived", dto, cancellationToken);
            logger.LogDebug("Broadcast segment {Index} for meet {MeetId}", i, meetId);
            startMs = endMs + 1000;
        }
    }

    private sealed record SessionState(CancellationTokenSource Cts, Task Task);
}
