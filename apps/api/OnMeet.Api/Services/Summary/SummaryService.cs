namespace OnMeet.Api.Services.Summary;

public sealed class SummaryService(ISummaryJobService summaryJobs)
{
    public Task EnqueueSummaryJobAsync(Guid meetId, CancellationToken cancellationToken) =>
        summaryJobs.EnqueueAsync(meetId, cancellationToken);
}
