using Microsoft.AspNetCore.Mvc;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/transcript")]
public class MeetsTranscriptController : ControllerBase
{
    [HttpPatch]
    public IActionResult UpdateTranscript(Guid meetId, [FromBody] TranscriptActionRequest request) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpGet("status")]
    public IActionResult GetStatus(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpGet]
    public IActionResult GetTranscript(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpGet("download")]
    public IActionResult Download(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpPost("notify")]
    public IActionResult NotifyParticipants(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);
}
