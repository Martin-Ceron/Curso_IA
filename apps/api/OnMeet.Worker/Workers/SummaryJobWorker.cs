namespace OnMeet.Worker.Workers;

public sealed class SummaryJobWorker(
    ILogger<SummaryJobWorker> logger,
    Services.SummaryProcessor processor) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("Summary job worker started (stub — no queue connected).");

        while (!stoppingToken.IsCancellationRequested)
        {
            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}
