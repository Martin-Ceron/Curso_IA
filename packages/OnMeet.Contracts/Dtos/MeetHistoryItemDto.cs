using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record MeetHistoryItemDto(
    MeetDto Meet,
    TranscriptStatus TranscriptStatus,
    SummaryStatus SummaryStatus,
    string Language,
    string? Snippet);
