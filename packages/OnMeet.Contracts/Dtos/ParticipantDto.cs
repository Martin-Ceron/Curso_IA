using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Dtos;

public record ParticipantDto(
    Guid UserId,
    string DisplayName,
    string? AvatarUrl,
    ParticipantRole Role);
