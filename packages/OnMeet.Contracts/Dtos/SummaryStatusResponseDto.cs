using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record SummaryStatusResponseDto(
    SummaryStatus Status,
    DateTimeOffset? ProcessingStartedAt,
    string? ErrorMessage);
