using OnMeet.Contracts.Enums;

namespace OnMeet.Persistence.Entities;

public sealed class ProcessingJobEntity
{
    public Guid Id { get; set; }
    public Guid MeetId { get; set; }
    public string JobType { get; set; } = "summary";
    public ProcessingJobStatus Status { get; set; }
    public int AttemptCount { get; set; }
    public DateTimeOffset? StartedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public MeetEntity Meet { get; set; } = null!;
}
