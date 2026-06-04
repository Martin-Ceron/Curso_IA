namespace OnMeet.Contracts.Dtos;

public record TranscriptPermissionDto(
    Guid UserId,
    bool CanViewSummary,
    bool CanViewTranscript,
    bool CanViewLiveTranscript,
    bool CanDownload);
