using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Dtos;
using OnMeet.Api.Services.Auth;
using OnMeet.Persistence;

namespace OnMeet.Api.Services.Summary;

public sealed class SummaryReadService(
    OnMeetDbContext db,
    IMeetAuthorizationService authorization) : ISummaryReadService
{
    public async Task<MeetSummaryResponseDto?> GetSummaryAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null)
            return null;

        if (!access.Permission.CanViewSummary)
            throw new UnauthorizedAccessException();

        var meet = await db.Meets
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == meetId, cancellationToken);

        if (meet is null)
            return null;

        var summary = await db.Summaries
            .AsNoTracking()
            .Include(s => s.ActionItems)
            .FirstOrDefaultAsync(s => s.MeetId == meetId, cancellationToken);

        if (summary is null || summary.Status != Contracts.Enums.SummaryStatus.Ready)
            return null;

        var participants = await db.Participants
            .AsNoTracking()
            .Include(p => p.User)
            .Where(p => p.MeetId == meetId)
            .OrderByDescending(p => p.Role)
            .ThenBy(p => p.DisplayName)
            .ToListAsync(cancellationToken);

        return new MeetSummaryResponseDto(
            SummaryMapper.ToMeetDto(meet),
            participants.Select(SummaryMapper.ToParticipantDto).ToList(),
            SummaryMapper.ToSummaryDto(summary),
            access.Permission);
    }

    public async Task<SummaryStatusResponseDto?> GetStatusAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null)
            return null;

        if (!access.IsHost && !access.Permission.CanViewSummary)
            throw new UnauthorizedAccessException();

        var summary = await db.Summaries
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.MeetId == meetId, cancellationToken);

        if (summary is null)
            return null;

        return new SummaryStatusResponseDto(
            summary.Status,
            summary.ProcessingStartedAt,
            summary.ErrorMessage);
    }

    public async Task<string?> BuildDownloadTextAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var access = await authorization.GetAccessAsync(meetId, userId, cancellationToken);
        if (access is null || !access.Permission.CanDownload)
            throw new UnauthorizedAccessException();

        var meet = await db.Meets.AsNoTracking().FirstOrDefaultAsync(m => m.Id == meetId, cancellationToken);
        var summary = await db.Summaries
            .AsNoTracking()
            .Include(s => s.ActionItems)
            .FirstOrDefaultAsync(s => s.MeetId == meetId && s.Status == Contracts.Enums.SummaryStatus.Ready, cancellationToken);

        if (meet is null || summary is null)
            return null;

        var lines = new List<string>
        {
            meet.Title,
            $"Duración: {meet.DurationSec / 60} min",
            "",
            "RESUMEN EJECUTIVO",
            summary.ExecutiveSummary ?? "",
            "",
            "PUNTOS CLAVE",
        };
        lines.AddRange(summary.KeyPoints.Select(p => $"- {p}"));
        lines.Add("");
        lines.Add("DECISIONES");
        lines.AddRange(summary.Decisions.Select(d => $"- {d}"));
        lines.Add("");
        lines.Add("ACTION ITEMS");
        foreach (var item in summary.ActionItems.OrderBy(a => a.SortOrder))
            lines.Add($"- [ ] {item.Description} ({item.AssigneeName ?? "sin asignar"})");

        return string.Join(Environment.NewLine, lines);
    }
}
