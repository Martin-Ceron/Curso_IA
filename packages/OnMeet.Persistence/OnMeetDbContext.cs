using Microsoft.EntityFrameworkCore;
using OnMeet.Persistence.Entities;

namespace OnMeet.Persistence;

public sealed class OnMeetDbContext(DbContextOptions<OnMeetDbContext> options) : DbContext(options)
{
    public DbSet<UserEntity> Users => Set<UserEntity>();
    public DbSet<MeetEntity> Meets => Set<MeetEntity>();
    public DbSet<ParticipantEntity> Participants => Set<ParticipantEntity>();
    public DbSet<TranscriptEntity> Transcripts => Set<TranscriptEntity>();
    public DbSet<TranscriptSegmentEntity> TranscriptSegments => Set<TranscriptSegmentEntity>();
    public DbSet<SummaryEntity> Summaries => Set<SummaryEntity>();
    public DbSet<ActionItemEntity> ActionItems => Set<ActionItemEntity>();
    public DbSet<TranscriptPermissionEntity> TranscriptPermissions => Set<TranscriptPermissionEntity>();
    public DbSet<ProcessingJobEntity> ProcessingJobs => Set<ProcessingJobEntity>();
    public DbSet<UserConsentEntity> UserConsents => Set<UserConsentEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UserEntity>(e =>
        {
            e.ToTable("users");
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.FirebaseUid).IsUnique();
            e.Property(x => x.FirebaseUid).HasMaxLength(128);
        });

        modelBuilder.Entity<MeetEntity>(e =>
        {
            e.ToTable("meets");
            e.HasKey(x => x.Id);
            e.HasOne(x => x.HostUser).WithMany().HasForeignKey(x => x.HostUserId);
            e.Property(x => x.Title).HasMaxLength(500);
        });

        modelBuilder.Entity<ParticipantEntity>(e =>
        {
            e.ToTable("participants");
            e.HasKey(x => new { x.MeetId, x.UserId });
            e.HasOne(x => x.Meet).WithMany(m => m.Participants).HasForeignKey(x => x.MeetId);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId);
        });

        modelBuilder.Entity<TranscriptEntity>(e =>
        {
            e.ToTable("transcripts");
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.MeetId).IsUnique();
            e.HasOne(x => x.Meet).WithOne(m => m.Transcript).HasForeignKey<TranscriptEntity>(x => x.MeetId);
        });

        modelBuilder.Entity<TranscriptSegmentEntity>(e =>
        {
            e.ToTable("transcript_segments");
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Transcript).WithMany(t => t.Segments).HasForeignKey(x => x.TranscriptId);
        });

        modelBuilder.Entity<SummaryEntity>(e =>
        {
            e.ToTable("summaries");
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.MeetId).IsUnique();
            e.HasOne(x => x.Meet).WithOne(m => m.Summary).HasForeignKey<SummaryEntity>(x => x.MeetId);
            e.Property(x => x.KeyPoints).HasColumnType("jsonb");
            e.Property(x => x.Decisions).HasColumnType("jsonb");
        });

        modelBuilder.Entity<ActionItemEntity>(e =>
        {
            e.ToTable("action_items");
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Summary).WithMany(s => s.ActionItems).HasForeignKey(x => x.SummaryId);
        });

        modelBuilder.Entity<TranscriptPermissionEntity>(e =>
        {
            e.ToTable("transcript_permissions");
            e.HasKey(x => new { x.MeetId, x.UserId });
            e.HasOne(x => x.Meet).WithMany().HasForeignKey(x => x.MeetId);
        });

        modelBuilder.Entity<ProcessingJobEntity>(e =>
        {
            e.ToTable("processing_jobs");
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Meet).WithMany().HasForeignKey(x => x.MeetId);
            e.HasIndex(x => new { x.Status, x.CreatedAt });
        });

        modelBuilder.Entity<UserConsentEntity>(e =>
        {
            e.ToTable("user_consents");
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.UserId, x.ConsentType, x.CopyVersion }).IsUnique();
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId);
        });
    }
}
