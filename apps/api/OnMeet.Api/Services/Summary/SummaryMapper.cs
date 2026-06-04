using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Summary;

internal static class SummaryMapper
{
    public static MeetDto ToMeetDto(MeetEntity meet) =>
        new(
            meet.Id,
            meet.Title,
            meet.StartedAt,
            meet.EndedAt,
            meet.DurationSec,
            meet.HostUserId,
            meet.Status,
            null);

    public static ParticipantDto ToParticipantDto(ParticipantEntity p) =>
        new(
            p.UserId,
            p.DisplayName ?? p.User?.DisplayName ?? "Participant",
            p.User?.AvatarUrl,
            p.Role);

    public static SummaryDto ToSummaryDto(SummaryEntity summary) =>
        new(
            summary.MeetId,
            summary.Status,
            summary.ExecutiveSummary,
            summary.KeyPoints,
            summary.Decisions,
            summary.ActionItems
                .OrderBy(a => a.SortOrder)
                .Select(a => new ActionItemDto(a.Id, a.Description, a.AssigneeUserId, a.AssigneeName, a.SourceSegmentId))
                .ToList(),
            summary.GeneratedAt,
            summary.ProcessingStartedAt,
            summary.ErrorMessage);
}
