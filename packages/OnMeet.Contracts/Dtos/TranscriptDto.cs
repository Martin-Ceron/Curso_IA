using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record TranscriptDto(
    Guid MeetId,
    TranscriptStatus Status,
    string Language,
    IReadOnlyList<TranscriptSegmentDto>? Segments,
    string? S3ObjectKey,
    DateTimeOffset UpdatedAt);
