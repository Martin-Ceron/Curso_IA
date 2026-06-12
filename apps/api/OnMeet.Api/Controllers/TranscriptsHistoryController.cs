using Microsoft.AspNetCore.Mvc;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.History;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/transcripts")]
public class TranscriptsHistoryController(
    IHistoryService history,
    IUserContext userContext) : ControllerBase
{
    [HttpGet("history")]
    public async Task<IActionResult> GetHistory(
        [FromQuery] string? query,
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        [FromQuery] int page = 1,
        CancellationToken cancellationToken = default)
    {
        if (userContext.UserId is not { } userId)
            return Unauthorized();

        var result = await history.GetHistoryAsync(userId, query, from, to, page, cancellationToken);
        return Ok(result);
    }
}
