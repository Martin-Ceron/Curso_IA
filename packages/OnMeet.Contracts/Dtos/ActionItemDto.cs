namespace OnMeet.Contracts.Dtos;

public record ActionItemDto(
    Guid Id,
    string Text,
    Guid? AssigneeUserId,
    string? AssigneeName,
    Guid? SourceSegmentId);
