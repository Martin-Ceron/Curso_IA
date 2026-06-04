using OnMeet.Contracts.Enums;

namespace OnMeet.Persistence.Entities;

public sealed class ParticipantEntity
{
    public Guid MeetId { get; set; }
    public Guid UserId { get; set; }
    public ParticipantRole Role { get; set; }
    public string? DisplayName { get; set; }
    public DateTimeOffset JoinedAt { get; set; }
    public DateTimeOffset? LeftAt { get; set; }

    public MeetEntity Meet { get; set; } = null!;
    public UserEntity User { get; set; } = null!;
}
