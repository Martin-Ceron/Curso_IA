using OnMeet.Contracts.Enums;

namespace OnMeet.Persistence.Entities;

public sealed class TranscriptEntity
{
    public Guid Id { get; set; }
    public Guid MeetId { get; set; }
    public TranscriptStatus Status { get; set; }
    public string? Language { get; set; }
    public string? S3JsonKey { get; set; }
    public string? S3TxtKey { get; set; }
    public string? SttProvider { get; set; }
    public DateTimeOffset? StartedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public MeetEntity Meet { get; set; } = null!;
    public ICollection<TranscriptSegmentEntity> Segments { get; set; } = [];
}
