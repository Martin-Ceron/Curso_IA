using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;
using OnMeet.Persistence.Services;

namespace OnMeet.Worker.Services;

public sealed class SummaryProcessor(
    OnMeetDbContext db,
    ILLMProvider llmProvider,
    ILogger<SummaryProcessor> logger)
{
    public async Task<bool> ProcessNextJobAsync(CancellationToken cancellationToken)
    {
        var job = await db.ProcessingJobs
            .Where(j => j.Status == ProcessingJobStatus.Queued)
            .OrderBy(j => j.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        if (job is null)
            return false;

        job.Status = ProcessingJobStatus.Running;
        job.StartedAt = DateTimeOffset.UtcNow;
        job.AttemptCount++;

        var summary = await db.Summaries.FirstOrDefaultAsync(s => s.MeetId == job.MeetId, cancellationToken);
        if (summary is null)
        {
            await FailJobAsync(job, "Summary record not found.", cancellationToken);
            return true;
        }

        summary.Status = SummaryStatus.Processing;
        summary.ProcessingStartedAt = DateTimeOffset.UtcNow;
        summary.ErrorMessage = null;
        summary.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(cancellationToken);

        try
        {
            var transcript = await db.Transcripts
                .Include(t => t.Segments)
                .FirstAsync(t => t.MeetId == job.MeetId, cancellationToken);

            var transcriptText = string.Join(
                "\n",
                transcript.Segments
                    .OrderBy(s => s.StartMs)
                    .Select(s => $"{s.SpeakerLabel}: {s.Content}"));

            var generated = await llmProvider.GenerateSummaryAsync(job.MeetId, transcriptText, cancellationToken);

            db.ActionItems.RemoveRange(db.ActionItems.Where(a => a.SummaryId == summary.Id));

            var sort = 0;
            foreach (var (text, assignee) in generated.ActionItems)
            {
                db.ActionItems.Add(new ActionItemEntity
                {
                    Id = Guid.NewGuid(),
                    SummaryId = summary.Id,
                    Description = text,
                    AssigneeName = assignee,
                    SortOrder = sort++,
                    CreatedAt = DateTimeOffset.UtcNow,
                });
            }

            summary.ExecutiveSummary = generated.ExecutiveSummary;
            summary.KeyPoints = generated.KeyPoints.ToList();
            summary.Decisions = generated.Decisions.ToList();
            summary.Status = SummaryStatus.Ready;
            summary.LlmProvider = "stub";
            summary.GeneratedAt = DateTimeOffset.UtcNow;
            summary.UpdatedAt = DateTimeOffset.UtcNow;

            job.Status = ProcessingJobStatus.Completed;
            job.CompletedAt = DateTimeOffset.UtcNow;

            await db.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Summary ready for meet {MeetId}", job.MeetId);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Summary job failed for meet {MeetId}", job.MeetId);
            await FailJobAsync(job, ex.Message, cancellationToken);
        }

        return true;
    }

    private async Task FailJobAsync(
        ProcessingJobEntity job,
        string message,
        CancellationToken cancellationToken)
    {
        job.Status = ProcessingJobStatus.Failed;
        job.ErrorMessage = message;
        job.CompletedAt = DateTimeOffset.UtcNow;

        var summary = await db.Summaries.FirstOrDefaultAsync(s => s.MeetId == job.MeetId, cancellationToken);
        if (summary is not null)
        {
            summary.Status = SummaryStatus.Failed;
            summary.ErrorMessage = message;
            summary.UpdatedAt = DateTimeOffset.UtcNow;
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
