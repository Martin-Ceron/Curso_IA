using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Summary;

public sealed class SummaryJobService(OnMeetDbContext db) : ISummaryJobService
{
    public async Task<bool> EnqueueAsync(Guid meetId, CancellationToken cancellationToken)
    {
        var meet = await db.Meets.FirstOrDefaultAsync(m => m.Id == meetId, cancellationToken);
        if (meet is null)
            return false;

        var transcript = await db.Transcripts.FirstOrDefaultAsync(t => t.MeetId == meetId, cancellationToken);
        if (transcript is null || transcript.Status != TranscriptStatus.Completed)
            return false;

        var summary = await db.Summaries.FirstOrDefaultAsync(s => s.MeetId == meetId, cancellationToken);
        if (summary is null)
        {
            summary = new SummaryEntity
            {
                Id = Guid.NewGuid(),
                MeetId = meetId,
                Status = SummaryStatus.Pending,
                KeyPoints = [],
                Decisions = [],
                CreatedAt = DateTimeOffset.UtcNow,
                UpdatedAt = DateTimeOffset.UtcNow,
            };
            db.Summaries.Add(summary);
        }
        else
        {
            summary.Status = SummaryStatus.Pending;
            summary.ErrorMessage = null;
            summary.UpdatedAt = DateTimeOffset.UtcNow;
            db.ActionItems.RemoveRange(db.ActionItems.Where(a => a.SummaryId == summary.Id));
        }

        var existingJob = await db.ProcessingJobs
            .Where(j => j.MeetId == meetId && j.JobType == "summary")
            .OrderByDescending(j => j.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        if (existingJob is { Status: ProcessingJobStatus.Queued or ProcessingJobStatus.Running })
            return true;

        db.ProcessingJobs.Add(new ProcessingJobEntity
        {
            Id = Guid.NewGuid(),
            MeetId = meetId,
            JobType = "summary",
            Status = ProcessingJobStatus.Queued,
            AttemptCount = 0,
            CreatedAt = DateTimeOffset.UtcNow,
        });

        await db.SaveChangesAsync(cancellationToken);
        return true;
    }
}
