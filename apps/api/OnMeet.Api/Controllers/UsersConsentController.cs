using Microsoft.AspNetCore.Mvc;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.Consent;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/users/consent")]
public class UsersConsentController(
    IConsentService consent,
    IUserContext userContext) : ControllerBase
{
    [HttpGet("transcription")]
    public async Task<IActionResult> HasConsent(CancellationToken cancellationToken)
    {
        if (userContext.UserId is not { } userId)
            return Unauthorized();

        var has = await consent.HasConsentAsync(userId, cancellationToken);
        return Ok(new { hasConsent = has });
    }

    [HttpPost("transcription")]
    public async Task<IActionResult> RecordConsent(
        [FromBody] ConsentRequest request,
        CancellationToken cancellationToken)
    {
        if (userContext.UserId is not { } userId)
            return Unauthorized();

        var result = await consent.RecordConsentAsync(userId, request.CopyVersion, cancellationToken);
        return Ok(result);
    }
}
