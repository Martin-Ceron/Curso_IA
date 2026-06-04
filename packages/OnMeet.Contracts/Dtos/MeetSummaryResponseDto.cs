namespace OnMeet.Contracts.Dtos;

public record MeetSummaryResponseDto(
    MeetDto Meet,
    IReadOnlyList<ParticipantDto> Participants,
    SummaryDto Summary,
    TranscriptPermissionDto Permission);
