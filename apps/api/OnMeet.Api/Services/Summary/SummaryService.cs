namespace OnMeet.Api.Services.Summary;

public sealed class SummaryService(ILLMProvider llmProvider)
{
    public Task EnqueueSummaryJobAsync(Guid meetId, CancellationToken cancellationToken)
    {
        // TODO: enqueue to SQS
        return Task.CompletedTask;
    }
}
