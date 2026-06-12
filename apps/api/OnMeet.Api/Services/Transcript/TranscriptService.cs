using Microsoft.EntityFrameworkCore;
using OnMeet.Api.Services.Auth;
using OnMeet.Api.Services.Summary;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Transcript;

public sealed class TranscriptService(
    OnMeetDbContext db,
    IMeetAuthorizationService authorization,
    ILiveTranscriptBroadcaster broadcaster,
    ISummaryJobService summaryJobs) : ITranscriptService
{
    public async Task<bool> ApplyActionAsync(
        Guid meetId,
        Guid userId,
        string action,
        CancellationToken cancellationToken)
    {
        if (!await authorization.IsHostAsync(meetId, userId, cancellationToken))
            throw new UnauthorizedAccessException();

        var meet = await db.Meets.FirstOrDefaultAsync(m => m.Id == meetId, cancellationToken);
        if (meet is null)
            return false;

        var transcript = await db.Transcripts.FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);
        if (transcript is null)
        {
            transcript = new TranscriptEntity
            {
                Id = Guid.NewGuid(),
                MeetId = meetId,
                Status = TranscriptStatus.Idle,
                Language = "es",
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow,
            };
            db.Transcripts.Add(transcript);
        }

        var normalized = action.Trim().ToLowerInvariant();
        switch (normalized)
        {
            case "start":
                transcript.Status = TranscriptStatus.Live;
                transcript.Language ??= "es";
                transcript.StartedAt = DateTimeOffset.UtcNow;
                transcript.UpdatedAt = DateTimeOffset.UtcNow;
                meet.Status = MeetStatus.Live;
                meet.StartedAt ??= DateTimeOffset.UtcNow;
                meet.UpdatedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(cancellationToken);
                await broadcaster.StartAsync(meetId, cancellationToken);
                break;

            case "pause":
                transcript.Status = TranscriptStatus.Paused;
                transcript.UpdatedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(cancellationToken);
                await broadcaster.PauseAsync(meetId, cancellationToken);
                break;

            case "stop":
                await broadcaster.StopAsync(meetId, cancellationToken);
                transcript.Status = TranscriptStatus.Completed;
                transcript.CompletedAt = DateTimeOffset.UtcNow;
                transcript.UpdatedAt = DateTimeOffset.UtcNow;
                meet.Status = MeetStatus.Ended;
                meet.EndedAt = DateTimeOffset.UtcNow;
                if (meet.StartedAt.HasValue)
                    meet.DurationSec = (int)(meet.EndedAt.Value - meet.StartedAt.Value).TotalSeconds;
                meet.UpdatedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(cancellationToken);
                await summaryJobs.EnqueueAsync(meetId, cancellationToken);
                break;

            default:
                throw new ArgumentException($"Unknown action: {action}");
        }

        return true;
    }
}
