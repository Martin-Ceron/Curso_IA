using Microsoft.EntityFrameworkCore;
using OnMeet.Api.Services.Auth;
using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;

namespace OnMeet.Api.Services.Transcript;

public sealed class TranscriptReadService(
    OnMeetDbContext db,
    IMeetAuthorizationService authorization) : ITranscriptReadService
{
    public async Task<TranscriptStatusResponseDto?> GetStatusAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null)
            return null;

        if (!access.IsHost && !access.Permission.CanViewLiveTranscript && !access.Permission.CanViewTranscript)
            throw new UnauthorizedAccessException();

        var transcript = await db.Transcripts.AsNoTracking()
            .FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);

        if (transcript is null)
            return new TranscriptStatusResponseDto(TranscriptStatus.Idle, "es", null);

        return new TranscriptStatusResponseDto(
            transcript.Status,
            transcript.Language,
            transcript.UpdatedAt);
    }

    public async Task<TranscriptDto?> GetTranscriptAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null)
            return null;

        if (!access.Permission.CanViewTranscript && !access.IsHost)
            throw new UnauthorizedAccessException();

        var transcript = await db.Transcripts.AsNoTracking()
            .Include(t => t.Segments)
            .FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);

        if (transcript is null)
            return null;

        var segments = transcript.Segments
            .OrderBy(s => s.StartMs)
            .Select(s => new TranscriptSegmentDto(
                s.Id,
                s.SpeakerId ?? Guid.Empty,
                s.SpeakerLabel,
                s.Content,
                s.StartMs,
                s.EndMs,
                s.Confidence))
            .ToList();

        return new TranscriptDto(
            meetId,
            transcript.Status,
            transcript.Language ?? "es",
            segments,
            null,
            transcript.UpdatedAt);
    }

    public async Task<string?> BuildDownloadTextAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null || (!access.Permission.CanDownload && !access.IsHost))
            throw new UnauthorizedAccessException();

        var meet = await db.Meets.AsNoTracking().FirstOrDefaultAsync(m => m.Id == meetId, cancellationToken);
        var transcript = await db.Transcripts.AsNoTracking()
            .Include(t => t.Segments)
            .FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);

        if (meet is null || transcript is null)
            return null;

        var lines = new List<string> { meet.Title, "" };
        foreach (var s in transcript.Segments.OrderBy(x => x.StartMs))
        {
            var ts = TimeSpan.FromMilliseconds(s.StartMs);
            lines.Add($"[{ts:hh\\:mm\\:ss}] {s.SpeakerLabel}: {s.Content}");
        }

        return string.Join(Environment.NewLine, lines);
    }
}
