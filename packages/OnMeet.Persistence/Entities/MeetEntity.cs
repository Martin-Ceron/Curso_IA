using OnMeet.Contracts.Enums;

namespace OnMeet.Persistence.Entities;

public sealed class MeetEntity
{
    public Guid Id { get; set; }
    public Guid HostUserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public MeetStatus Status { get; set; }
    public DateTimeOffset? StartedAt { get; set; }
    public DateTimeOffset? EndedAt { get; set; }
    public int? DurationSec { get; set; }
    public string? RecordingS3Key { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public UserEntity HostUser { get; set; } = null!;
    public ICollection<ParticipantEntity> Participants { get; set; } = [];
    public TranscriptEntity? Transcript { get; set; }
    public SummaryEntity? Summary { get; set; }
}
