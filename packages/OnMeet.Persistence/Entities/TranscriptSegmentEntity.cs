namespace OnMeet.Persistence.Entities;

public sealed class TranscriptSegmentEntity
{
    public Guid Id { get; set; }
    public Guid TranscriptId { get; set; }
    public Guid? SpeakerId { get; set; }
    public string SpeakerLabel { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public int StartMs { get; set; }
    public int EndMs { get; set; }
    public float? Confidence { get; set; }
    public bool IsFinal { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }

    public TranscriptEntity Transcript { get; set; } = null!;
}
