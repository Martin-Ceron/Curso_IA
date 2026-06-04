namespace OnMeet.Api.Authorization;

public interface IUserContext
{
    Guid? UserId { get; }
    bool IsAuthenticated { get; }
}
