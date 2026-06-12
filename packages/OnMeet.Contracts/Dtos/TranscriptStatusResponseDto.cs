using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record TranscriptStatusResponseDto(
    TranscriptStatus Status,
    string? Language,
    DateTimeOffset? UpdatedAt);

public record HistoryListResponseDto(
    IReadOnlyList<MeetHistoryItemDto> Items,
    int Total);

public record PermissionEntryDto(
    Guid UserId,
    string DisplayName,
    AccessLevel? AccessLevel,
    bool CanViewSummary,
    bool CanViewTranscript,
    bool CanDownload);

public record PermissionsListResponseDto(
    IReadOnlyList<PermissionEntryDto> Participants);

public record ConsentResponseDto(bool Accepted, DateTimeOffset AcceptedAt);
