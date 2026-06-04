using OnMeet.Contracts.Enums;

namespace OnMeet.Persistence.Entities;

public sealed class SummaryEntity
{
    public Guid Id { get; set; }
    public Guid MeetId { get; set; }
    public SummaryStatus Status { get; set; }
    public string? ExecutiveSummary { get; set; }
    public List<string> KeyPoints { get; set; } = [];
    public List<string> Decisions { get; set; } = [];
    public string? LlmProvider { get; set; }
    public DateTimeOffset? GeneratedAt { get; set; }
    public DateTimeOffset? ProcessingStartedAt { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }

    public MeetEntity Meet { get; set; } = null!;
    public ICollection<ActionItemEntity> ActionItems { get; set; } = [];
}
