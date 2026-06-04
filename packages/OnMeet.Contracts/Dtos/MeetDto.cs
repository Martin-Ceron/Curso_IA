using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record MeetDto(
    Guid Id,
    string Title,
    DateTimeOffset? StartedAt,
    DateTimeOffset? EndedAt,
    int? DurationSec,
    Guid HostUserId,
    MeetStatus Status,
    string? RecordingUrl);
