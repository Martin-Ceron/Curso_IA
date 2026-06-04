using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;

namespace OnMeet.Api.Services.Auth;

public sealed record MeetAuthorizationResult(
    bool IsHost,
    ParticipantRole Role,
    TranscriptPermissionDto Permission);
