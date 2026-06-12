using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;

namespace OnMeet.Api.Services.History;

public sealed class HistoryService(OnMeetDbContext db) : IHistoryService
{
    private const int PageSize = 20;

    public async Task<HistoryListResponseDto> GetHistoryAsync(
        Guid userId,
        string? query,
        DateTimeOffset? from,
        DateTimeOffset? to,
        int page,
        CancellationToken cancellationToken)
    {
        var hostedMeetIds = db.Meets.Where(m => m.HostUserId == userId).Select(m => m.Id);
        var sharedMeetIds = db.TranscriptPermissions
            .Where(p => p.UserId == userId && p.RevokedAt == null && p.CanViewSummary)
            .Select(p => p.MeetId);

        var meetIds = hostedMeetIds.Union(sharedMeetIds);

        var meetsQuery = db.Meets.AsNoTracking()
            .Where(m => meetIds.Contains(m.Id));

        if (!string.IsNullOrWhiteSpace(query))
            meetsQuery = meetsQuery.Where(m => m.Title.Contains(query));

        if (from.HasValue)
            meetsQuery = meetsQuery.Where(m => m.StartedAt >= from || m.CreatedAt >= from);

        if (to.HasValue)
            meetsQuery = meetsQuery.Where(m => m.EndedAt <= to || m.CreatedAt <= to);

        var total = await meetsQuery.CountAsync(cancellationToken);
        var meets = await meetsQuery
            .OrderByDescending(m => m.EndedAt ?? m.StartedAt ?? m.CreatedAt)
            .Skip(Math.Max(0, page - 1) * PageSize)
            .Take(PageSize)
            .ToListAsync(cancellationToken);

        var items = new List<MeetHistoryItemDto>();
        foreach (var meet in meets)
        {
            var transcript = await db.Transcripts.AsNoTracking()
                .FirstOrDefaultAsync(t => t.MeetId == meet.Id, cancellationToken);
            var summary = await db.Summaries.AsNoTracking()
                .FirstOrDefaultAsync(s => s.MeetId == meet.Id, cancellationToken);

            var snippet = summary?.ExecutiveSummary;
            if (snippet?.Length > 120)
                snippet = snippet[..120] + "…";

            items.Add(new MeetHistoryItemDto(
                new MeetDto(
                    meet.Id,
                    meet.Title,
                    meet.StartedAt,
                    meet.EndedAt,
                    meet.DurationSec,
                    meet.HostUserId,
                    meet.Status,
                    null),
                transcript?.Status ?? TranscriptStatus.Idle,
                summary?.Status ?? SummaryStatus.Pending,
                transcript?.Language ?? "es",
                snippet));
        }

        return new HistoryListResponseDto(items, total);
    }
}
