namespace OnMeet.Worker.Services;

public sealed class SummaryProcessor(ILogger<SummaryProcessor> logger)
{
    public Task ProcessMeetAsync(Guid meetId, CancellationToken cancellationToken)
    {
        logger.LogInformation("Summary processing stub for meet {MeetId}", meetId);
        throw new NotImplementedException("Summary pipeline — implement with SQS + LLM.");
    }
}
