namespace OnMeet.Contracts.Dtos;

public record TranscriptSegmentDto(
    Guid Id,
    Guid SpeakerId,
    string SpeakerLabel,
    string Text,
    int StartMs,
    int EndMs,
    float? Confidence);
