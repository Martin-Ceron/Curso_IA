using Microsoft.AspNetCore.Mvc;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/users")]
public class UsersConsentController : ControllerBase
{
    [HttpPost("consent/transcription")]
    public IActionResult AcceptConsent([FromBody] ConsentRequest request) =>
        StatusCode(StatusCodes.Status501NotImplemented);
}
