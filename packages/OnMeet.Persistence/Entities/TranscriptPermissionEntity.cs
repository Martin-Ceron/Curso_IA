namespace OnMeet.Persistence.Entities;

public sealed class TranscriptPermissionEntity
{
    public Guid MeetId { get; set; }
    public Guid UserId { get; set; }
    public bool CanViewSummary { get; set; }
    public bool CanViewTranscript { get; set; }
    public bool CanViewLiveTranscript { get; set; }
    public bool CanDownload { get; set; }
    public Guid? GrantedByUserId { get; set; }
    public DateTimeOffset GrantedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }

    public MeetEntity Meet { get; set; } = null!;
}
