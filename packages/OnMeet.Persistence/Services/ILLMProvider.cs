using OnMeet.Contracts.Dtos;

namespace OnMeet.Persistence.Services;

public interface ILLMProvider
{
    Task<GeneratedSummaryContent> GenerateSummaryAsync(
        Guid meetId,
        string transcriptText,
        CancellationToken cancellationToken = default);
}

public sealed record GeneratedSummaryContent(
    string ExecutiveSummary,
    IReadOnlyList<string> KeyPoints,
    IReadOnlyList<string> Decisions,
    IReadOnlyList<(string Text, string? AssigneeName)> ActionItems);
