using OnMeet.Api.Authorization;
using OnMeet.Persistence;

namespace OnMeet.Api.Middleware;

public sealed class DevAuthMiddleware(RequestDelegate next, IWebHostEnvironment env)
{
    public async Task InvokeAsync(HttpContext context)
    {
        if (env.IsDevelopment())
        {
            var userId = DevSeedIds.HostUserId;
            if (context.Request.Headers.TryGetValue("X-Dev-User-Id", out var header)
                && Guid.TryParse(header.ToString(), out var parsed))
            {
                userId = parsed;
            }

            context.Items[UserContext.UserIdItemKey] = userId;
        }

        await next(context);
    }
}
