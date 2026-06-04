using Microsoft.AspNetCore.Mvc;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.Auth;
using OnMeet.Api.Services.Summary;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/summary")]
public class MeetsSummaryController(
    ISummaryReadService summaryRead,
    ISummaryJobService summaryJobs,
    IMeetAuthorizationService authorization,
    IUserContext userContext) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetSummary(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var result = await summaryRead.GetSummaryAsync(meetId, userId, cancellationToken);
            if (result is null)
                return NotFound();
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpGet("status")]
    public async Task<IActionResult> GetStatus(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var result = await summaryRead.GetStatusAsync(meetId, userId, cancellationToken);
            if (result is null)
                return NotFound();
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpPost("retry")]
    public async Task<IActionResult> Retry(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        if (!await authorization.IsHostAsync(meetId, userId, cancellationToken))
            return Forbid();

        var ok = await summaryJobs.EnqueueAsync(meetId, cancellationToken);
        if (!ok)
            return NotFound();

        return Accepted();
    }

    [HttpGet("download")]
    public async Task<IActionResult> Download(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var text = await summaryRead.BuildDownloadTextAsync(meetId, userId, cancellationToken);
            if (text is null)
                return NotFound();

            var bytes = System.Text.Encoding.UTF8.GetBytes(text);
            return File(bytes, "text/plain; charset=utf-8", $"summary-{meetId:N}.txt");
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    private bool TryGetUserId(out Guid userId)
    {
        if (userContext.UserId is { } id)
        {
            userId = id;
            return true;
        }

        userId = default;
        return false;
    }
}
