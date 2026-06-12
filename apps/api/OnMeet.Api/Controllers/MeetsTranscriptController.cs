using Microsoft.AspNetCore.Mvc;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.Transcript;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/transcript")]
public class MeetsTranscriptController(
    ITranscriptService transcriptService,
    ITranscriptReadService transcriptRead,
    IUserContext userContext,
    ILogger<MeetsTranscriptController> logger) : ControllerBase
{
    [HttpPatch]
    public async Task<IActionResult> UpdateTranscript(
        Guid meetId,
        [FromBody] TranscriptActionRequest request,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var ok = await transcriptService.ApplyActionAsync(meetId, userId, request.Action, cancellationToken);
            if (!ok)
                return NotFound();
            return NoContent();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("status")]
    public async Task<IActionResult> GetStatus(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var result = await transcriptRead.GetStatusAsync(meetId, userId, cancellationToken);
            if (result is null)
                return NotFound();
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetTranscript(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var result = await transcriptRead.GetTranscriptAsync(meetId, userId, cancellationToken);
            if (result is null)
                return NotFound();
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpGet("download")]
    public async Task<IActionResult> Download(Guid meetId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        try
        {
            var text = await transcriptRead.BuildDownloadTextAsync(meetId, userId, cancellationToken);
            if (text is null)
                return NotFound();
            var bytes = System.Text.Encoding.UTF8.GetBytes(text);
            return File(bytes, "text/plain; charset=utf-8", $"transcript-{meetId:N}.txt");
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpPost("notify")]
    public IActionResult NotifyParticipants(Guid meetId)
    {
        if (!TryGetUserId(out _))
            return Unauthorized();

        logger.LogInformation("Notify participants stub for meet {MeetId}", meetId);
        return Accepted();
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
