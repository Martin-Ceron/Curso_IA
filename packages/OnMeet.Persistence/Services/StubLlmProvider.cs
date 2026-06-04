namespace OnMeet.Persistence.Services;

public sealed class StubLlmProvider : ILLMProvider
{
    public Task<GeneratedSummaryContent> GenerateSummaryAsync(
        Guid meetId,
        string transcriptText,
        CancellationToken cancellationToken = default)
    {
        _ = meetId;
        _ = transcriptText;
        var content = new GeneratedSummaryContent(
            SummaryContentTemplates.ExecutiveSummary,
            SummaryContentTemplates.KeyPoints,
            SummaryContentTemplates.Decisions,
            SummaryContentTemplates.ActionItems
                .Select(a => (a.Text, (string?)a.AssigneeName))
                .ToList());
        return Task.FromResult(content);
    }
}
