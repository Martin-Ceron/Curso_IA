using Microsoft.EntityFrameworkCore;
using OnMeet.Api.Services.Auth;
using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Contracts.Requests;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Permissions;

public sealed class PermissionService(
    OnMeetDbContext db,
    IMeetAuthorizationService authorization) : IPermissionService
{
    public async Task<PermissionsListResponseDto?> GetPermissionsAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        if (!await authorization.IsHostAsync(meetId, userId, cancellationToken))
            throw new UnauthorizedAccessException();

        if (!await db.Meets.AnyAsync(m => m.Id == meetId, cancellationToken))
            return null;

        var participants = await db.Participants.AsNoTracking()
            .Include(p => p.User)
            .Where(p => p.MeetId == meetId && p.Role == ParticipantRole.Participant)
            .ToListAsync(cancellationToken);

        var permissions = await db.TranscriptPermissions.AsNoTracking()
            .Where(p => p.MeetId == meetId && p.RevokedAt == null)
            .ToDictionaryAsync(p => p.UserId, cancellationToken);

        var entries = participants.Select(p =>
        {
            permissions.TryGetValue(p.UserId, out var perm);
            AccessLevel? level = perm switch
            {
                null => null,
                { CanViewTranscript: true } => AccessLevel.Full,
                { CanViewSummary: true } => AccessLevel.Summary,
                _ => null,
            };

            return new PermissionEntryDto(
                p.UserId,
                p.DisplayName ?? p.User.DisplayName ?? "Participant",
                level,
                perm?.CanViewSummary ?? false,
                perm?.CanViewTranscript ?? false,
                perm?.CanDownload ?? false);
        }).ToList();

        return new PermissionsListResponseDto(entries);
    }

    public async Task<bool> UpdatePermissionsAsync(
        Guid meetId,
        Guid userId,
        UpdatePermissionsRequest request,
        CancellationToken cancellationToken)
    {
        if (!await authorization.IsHostAsync(meetId, userId, cancellationToken))
            throw new UnauthorizedAccessException();

        if (!await db.Meets.AnyAsync(m => m.Id == meetId, cancellationToken))
            return false;

        foreach (var grant in request.Grants)
        {
            var existing = await db.TranscriptPermissions
                .FirstOrDefaultAsync(p => p.MeetId == meetId && p.UserId == grant.UserId, cancellationToken);

            var (canSummary, canTranscript, canDownload, canLive) = grant.AccessLevel switch
            {
                AccessLevel.Summary => (true, false, false, false),
                AccessLevel.Full => (true, true, true, true),
                _ => (false, false, false, false),
            };

            if (existing is null)
            {
                db.TranscriptPermissions.Add(new TranscriptPermissionEntity
                {
                    MeetId = meetId,
                    UserId = grant.UserId,
                    CanViewSummary = canSummary,
                    CanViewTranscript = canTranscript,
                    CanDownload = canDownload,
                    CanViewLiveTranscript = canLive,
                    GrantedByUserId = userId,
                    GrantedAt = DateTimeOffset.UtcNow,
                });
            }
            else
            {
                existing.CanViewSummary = canSummary;
                existing.CanViewTranscript = canTranscript;
                existing.CanDownload = canDownload;
                existing.CanViewLiveTranscript = canLive;
                existing.RevokedAt = canSummary ? null : DateTimeOffset.UtcNow;
                existing.GrantedByUserId = userId;
                existing.GrantedAt = DateTimeOffset.UtcNow;
            }
        }

        await db.SaveChangesAsync(cancellationToken);
        return true;
    }
}
