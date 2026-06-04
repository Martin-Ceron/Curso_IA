using Microsoft.EntityFrameworkCore;
using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;
using OnMeet.Persistence;
using OnMeet.Persistence.Entities;

namespace OnMeet.Api.Services.Auth;

public sealed class MeetAuthorizationService(OnMeetDbContext db) : IMeetAuthorizationService
{
    public async Task<MeetAuthorizationResult?> GetAccessAsync(
        Guid meetId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var participant = await db.Participants
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.MeetId == meetId && p.UserId == userId, cancellationToken);

        if (participant is null && !await db.Meets.AnyAsync(m => m.Id == meetId && m.HostUserId == userId, cancellationToken))
            return null;

        var isHost = participant?.Role == ParticipantRole.Host
            || await db.Meets.AnyAsync(m => m.Id == meetId && m.HostUserId == userId, cancellationToken);

        if (isHost)
        {
            return new MeetAuthorizationResult(
                true,
                ParticipantRole.Host,
                new TranscriptPermissionDto(userId, true, true, true, true));
        }

        var permRow = await db.TranscriptPermissions
            .AsNoTracking()
            .FirstOrDefaultAsync(
                p => p.MeetId == meetId && p.UserId == userId && p.RevokedAt == null,
                cancellationToken);

        if (permRow is null)
        {
            return new MeetAuthorizationResult(
                false,
                ParticipantRole.Participant,
                new TranscriptPermissionDto(userId, false, false, false, false));
        }

        return new MeetAuthorizationResult(
            false,
            ParticipantRole.Participant,
            new TranscriptPermissionDto(
                userId,
                permRow.CanViewSummary,
                permRow.CanViewTranscript,
                permRow.CanViewLiveTranscript,
                permRow.CanDownload));
    }

    public Task<bool> IsHostAsync(Guid meetId, Guid userId, CancellationToken cancellationToken) =>
        db.Meets.AnyAsync(m => m.Id == meetId && m.HostUserId == userId, cancellationToken);
}
