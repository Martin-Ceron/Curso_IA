using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Dtos;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Consent;

public sealed class ConsentService(OnMeetDbContext db) : IConsentService
{
    private const string ConsentType = "transcription";
    private const string DefaultVersion = "1.0";

    public Task<bool> HasConsentAsync(Guid userId, CancellationToken cancellationToken) =>
        db.UserConsents.AnyAsync(
            c => c.UserId == userId && c.ConsentType == ConsentType && c.CopyVersion == DefaultVersion,
            cancellationToken);

    public async Task<ConsentResponseDto> RecordConsentAsync(
        Guid userId,
        string copyVersion,
        CancellationToken cancellationToken)
    {
        var version = string.IsNullOrWhiteSpace(copyVersion) ? DefaultVersion : copyVersion;
        var exists = await db.UserConsents.AnyAsync(
            c => c.UserId == userId && c.ConsentType == ConsentType && c.CopyVersion == version,
            cancellationToken);

        if (!exists)
        {
            var now = DateTimeOffset.UtcNow;
            db.UserConsents.Add(new UserConsentEntity
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                ConsentType = ConsentType,
                CopyVersion = version,
                AcceptedAt = now,
            });
            await db.SaveChangesAsync(cancellationToken);
            return new ConsentResponseDto(true, now);
        }

        var existing = await db.UserConsents.AsNoTracking()
            .FirstAsync(c => c.UserId == userId && c.ConsentType == ConsentType && c.CopyVersion == version, cancellationToken);
        return new ConsentResponseDto(true, existing.AcceptedAt);
    }
}
