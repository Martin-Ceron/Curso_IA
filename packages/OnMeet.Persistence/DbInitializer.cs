using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence.Entities;

namespace OnMeet.Persistence;

public sealed class DbInitializer(
    OnMeetDbContext db,
    ILogger<DbInitializer> logger) : IDbInitializer
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        if (db.Database.IsInMemory())
            await db.Database.EnsureCreatedAsync(cancellationToken);
        else
            await db.Database.MigrateAsync(cancellationToken);

        if (await db.Users.AnyAsync(cancellationToken))
        {
            logger.LogInformation(
                "Database already seeded. Demo meets: live={LiveId}, ready={ReadyId}, processing={ProcessingId}, dev user={UserId}",
                DevSeedIds.MeetLiveId,
                DevSeedIds.MeetReadyId,
                DevSeedIds.MeetProcessingId,
                DevSeedIds.HostUserId);
            return;
        }

        var now = DateTimeOffset.UtcNow;
        var meetDate = new DateTimeOffset(2026, 6, 1, 10, 0, 0, TimeSpan.Zero);

        var host = new UserEntity
        {
            Id = DevSeedIds.HostUserId,
            FirebaseUid = DevSeedIds.HostFirebaseUid,
            Email = "host@dev.onmeet.local",
            DisplayName = "Host Dev",
            CreatedAt = now,
            UpdatedAt = now,
        };

        var participant = new UserEntity
        {
            Id = DevSeedIds.ParticipantUserId,
            FirebaseUid = "dev-participant",
            Email = "participant@dev.onmeet.local",
            DisplayName = "Participant Dev",
            CreatedAt = now,
            UpdatedAt = now,
        };

        db.Users.AddRange(host, participant);
        EnsureGuestUsers(now);

        SeedMeetReady(now, meetDate);
        SeedMeetProcessing(now, meetDate);
        SeedMeetLive(now);
        SeedTranscriptSegments();

        await db.SaveChangesAsync(cancellationToken);

        logger.LogInformation(
            "Database seeded. Meet live: {LiveId} | Meet ready: {ReadyId} | Meet processing: {ProcessingId} | Dev user: {UserId}",
            DevSeedIds.MeetLiveId,
            DevSeedIds.MeetReadyId,
            DevSeedIds.MeetProcessingId,
            DevSeedIds.HostUserId);
    }

    private void SeedMeetReady(DateTimeOffset now, DateTimeOffset meetDate)
    {
        var meetId = DevSeedIds.MeetReadyId;
        var transcriptId = Guid.Parse("33333333-3333-3333-3333-333333333301");
        var summaryId = Guid.Parse("44444444-4444-4444-4444-444444444401");

        var meet = CreateMeet(meetId, "Sprint Planning — Q2", meetDate, now);
        db.Meets.Add(meet);
        AddParticipants(meetId, now);
        AddTranscript(meetId, transcriptId, TranscriptStatus.Completed, now);

        var summary = new SummaryEntity
        {
            Id = summaryId,
            MeetId = meetId,
            Status = SummaryStatus.Ready,
            ExecutiveSummary = SummaryContentTemplates.ExecutiveSummary,
            KeyPoints = SummaryContentTemplates.KeyPoints.ToList(),
            Decisions = SummaryContentTemplates.Decisions.ToList(),
            LlmProvider = "stub",
            GeneratedAt = now,
            ProcessingStartedAt = meetDate.AddMinutes(58),
            CreatedAt = now,
            UpdatedAt = now,
        };
        db.Summaries.Add(summary);

        var sort = 0;
        foreach (var (text, assignee) in SummaryContentTemplates.ActionItems)
        {
            db.ActionItems.Add(new ActionItemEntity
            {
                Id = Guid.NewGuid(),
                SummaryId = summaryId,
                Description = text,
                AssigneeName = assignee,
                SortOrder = sort++,
                CreatedAt = now,
            });
        }
    }

    private void SeedMeetLive(DateTimeOffset now)
    {
        var meetId = DevSeedIds.MeetLiveId;
        var transcriptId = Guid.Parse("33333333-3333-3333-3333-333333333303");

        var meet = new MeetEntity
        {
            Id = meetId,
            HostUserId = DevSeedIds.HostUserId,
            Title = "Daily Standup — Live Demo",
            Status = MeetStatus.Live,
            StartedAt = now.AddMinutes(-15),
            DurationSec = null,
            CreatedAt = now,
            UpdatedAt = now,
        };
        db.Meets.Add(meet);
        AddParticipants(meetId, now);
        AddTranscript(meetId, transcriptId, TranscriptStatus.Idle, now);

        db.Summaries.Add(new SummaryEntity
        {
            Id = Guid.Parse("44444444-4444-4444-4444-444444444403"),
            MeetId = meetId,
            Status = SummaryStatus.Pending,
            KeyPoints = [],
            Decisions = [],
            CreatedAt = now,
            UpdatedAt = now,
        });
    }

    private void SeedMeetProcessing(DateTimeOffset now, DateTimeOffset meetDate)
    {
        var meetId = DevSeedIds.MeetProcessingId;
        var transcriptId = Guid.Parse("33333333-3333-3333-3333-333333333302");
        var summaryId = Guid.Parse("44444444-4444-4444-4444-444444444402");

        var meet = CreateMeet(meetId, "Sprint Planning — Q2 (processing demo)", meetDate, now);
        db.Meets.Add(meet);
        AddParticipants(meetId, now);
        AddTranscript(meetId, transcriptId, TranscriptStatus.Completed, now);

        db.Summaries.Add(new SummaryEntity
        {
            Id = summaryId,
            MeetId = meetId,
            Status = SummaryStatus.Pending,
            KeyPoints = [],
            Decisions = [],
            CreatedAt = now,
            UpdatedAt = now,
        });

        db.ProcessingJobs.Add(new ProcessingJobEntity
        {
            Id = Guid.Parse("55555555-5555-5555-5555-555555555501"),
            MeetId = meetId,
            JobType = "summary",
            Status = ProcessingJobStatus.Queued,
            AttemptCount = 0,
            CreatedAt = now,
        });
    }

    private MeetEntity CreateMeet(Guid id, string title, DateTimeOffset meetDate, DateTimeOffset now) =>
        new()
        {
            Id = id,
            HostUserId = DevSeedIds.HostUserId,
            Title = title,
            Status = MeetStatus.Ended,
            StartedAt = meetDate,
            EndedAt = meetDate.AddMinutes(58),
            DurationSec = 3480,
            CreatedAt = now,
            UpdatedAt = now,
        };

    private static readonly string[] GuestNames =
        ["Ana García", "Carlos Ruiz", "Elena Martín", "María López", "Jorge Pérez", "Laura Sánchez"];

    private void EnsureGuestUsers(DateTimeOffset now)
    {
        for (var i = 0; i < GuestNames.Length; i++)
        {
            db.Users.Add(new UserEntity
            {
                Id = Guid.Parse($"aaaaaaaa-aaaa-aaaa-aaaa-{i:D12}"),
                FirebaseUid = $"dev-guest-{i}",
                DisplayName = GuestNames[i],
                CreatedAt = now,
                UpdatedAt = now,
            });
        }
    }

    private void AddParticipants(Guid meetId, DateTimeOffset now)
    {
        db.Participants.Add(new ParticipantEntity
        {
            MeetId = meetId,
            UserId = DevSeedIds.HostUserId,
            Role = ParticipantRole.Host,
            DisplayName = "Host Dev",
            JoinedAt = now,
        });

        for (var i = 0; i < GuestNames.Length; i++)
        {
            db.Participants.Add(new ParticipantEntity
            {
                MeetId = meetId,
                UserId = Guid.Parse($"aaaaaaaa-aaaa-aaaa-aaaa-{i:D12}"),
                Role = ParticipantRole.Participant,
                DisplayName = GuestNames[i],
                JoinedAt = now,
            });
        }
    }

    private void AddTranscript(Guid meetId, Guid transcriptId, TranscriptStatus status, DateTimeOffset now)
    {
        db.Transcripts.Add(new TranscriptEntity
        {
            Id = transcriptId,
            MeetId = meetId,
            Status = status,
            Language = "es",
            SttProvider = "stub",
            CompletedAt = now,
            CreatedAt = now,
            UpdatedAt = now,
        });
    }

    private void SeedTranscriptSegments()
    {
        var segments = new (Guid TranscriptId, string Speaker, string Content, int StartMs)[]
        {
            (Guid.Parse("33333333-3333-3333-3333-333333333301"), "Ana García", "Empecemos revisando el backlog del Q2.", 0),
            (Guid.Parse("33333333-3333-3333-3333-333333333301"), "Carlos Ruiz", "El lanzamiento queda para el viernes si QA aprueba.", 44000),
            (Guid.Parse("33333333-3333-3333-3333-333333333301"), "Elena Martín", "Necesito el brief de marketing antes del miércoles.", 80000),
            (Guid.Parse("33333333-3333-3333-3333-333333333302"), "Ana García", "Empecemos revisando el backlog del Q2.", 0),
            (Guid.Parse("33333333-3333-3333-3333-333333333302"), "Carlos Ruiz", "El lanzamiento queda para el viernes si QA aprueba.", 44000),
            (Guid.Parse("33333333-3333-3333-3333-333333333302"), "Elena Martín", "Necesito el brief de marketing antes del miércoles.", 80000),
        };

        var now = DateTimeOffset.UtcNow;
        foreach (var (transcriptId, speaker, content, startMs) in segments)
        {
            db.TranscriptSegments.Add(new TranscriptSegmentEntity
            {
                Id = Guid.NewGuid(),
                TranscriptId = transcriptId,
                SpeakerLabel = speaker,
                Content = content,
                StartMs = startMs,
                EndMs = startMs + 5000,
                CreatedAt = now,
            });
        }
    }
}
