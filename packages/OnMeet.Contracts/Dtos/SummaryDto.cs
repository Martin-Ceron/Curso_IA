using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record SummaryDto(
    Guid MeetId,
    SummaryStatus Status,
    string? ExecutiveSummary,
    IReadOnlyList<string> KeyPoints,
    IReadOnlyList<string> Decisions,
    IReadOnlyList<ActionItemDto> ActionItems,
    DateTimeOffset? GeneratedAt,
    DateTimeOffset? ProcessingStartedAt,
    string? ErrorMessage);
