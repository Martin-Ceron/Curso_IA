namespace OnMeet.Persistence.Entities;

public sealed class ActionItemEntity
{
    public Guid Id { get; set; }
    public Guid SummaryId { get; set; }
    public string Description { get; set; } = string.Empty;
    public Guid? AssigneeUserId { get; set; }
    public string? AssigneeName { get; set; }
    public Guid? SourceSegmentId { get; set; }
    public int SortOrder { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public SummaryEntity Summary { get; set; } = null!;
}
