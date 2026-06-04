using Microsoft.AspNetCore.Mvc;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/summary")]
public class MeetsSummaryController : ControllerBase
{
    [HttpGet]
    public IActionResult GetSummary(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpGet("status")]
    public IActionResult GetStatus(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpPost("retry")]
    public IActionResult Retry(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);
}
