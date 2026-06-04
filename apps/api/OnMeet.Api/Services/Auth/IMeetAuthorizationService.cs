namespace OnMeet.Api.Services.Auth;

public interface IMeetAuthorizationService
{
    Task<MeetAuthorizationResult?> GetAccessAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<bool> IsHostAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
}
