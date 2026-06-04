namespace OnMeet.Api.Services.Summary;

public interface ISummaryJobService
{
    Task<bool> EnqueueAsync(Guid meetId, CancellationToken cancellationToken);
}
