namespace OnMeet.Api.Authorization;

public sealed class UserContext(IHttpContextAccessor httpContextAccessor) : IUserContext
{
    public const string UserIdItemKey = "UserId";

    public Guid? UserId
    {
        get
        {
            var ctx = httpContextAccessor.HttpContext;
            if (ctx?.Items[UserIdItemKey] is Guid id)
                return id;
            return null;
        }
    }

    public bool IsAuthenticated => UserId.HasValue;
}
