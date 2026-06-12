namespace OnMeet.Persistence.Entities;

public sealed class UserConsentEntity
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string ConsentType { get; set; } = "transcription";
    public string CopyVersion { get; set; } = "1.0";
    public DateTimeOffset AcceptedAt { get; set; }

    public UserEntity User { get; set; } = null!;
}
