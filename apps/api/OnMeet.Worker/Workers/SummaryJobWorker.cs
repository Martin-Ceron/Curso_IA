namespace OnMeet.Worker.Workers;

public sealed class SummaryJobWorker(
    ILogger<SummaryJobWorker> logger,
    IServiceScopeFactory scopeFactory,
    IConfiguration configuration) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var interval = TimeSpan.FromSeconds(
            configuration.GetValue("SummaryWorker:PollIntervalSeconds", 2));

        logger.LogInformation("Summary job worker started (poll every {Seconds}s).", interval.TotalSeconds);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var processor = scope.ServiceProvider.GetRequiredService<Services.SummaryProcessor>();
                var processed = await processor.ProcessNextJobAsync(stoppingToken);
                if (!processed)
                    await Task.Delay(interval, stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Summary worker loop error");
                await Task.Delay(interval, stoppingToken);
            }
        }
    }
}
