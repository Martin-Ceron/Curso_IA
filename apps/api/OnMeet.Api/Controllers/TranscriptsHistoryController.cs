using Microsoft.AspNetCore.Mvc;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/transcripts")]
public class TranscriptsHistoryController : ControllerBase
{
    [HttpGet("history")]
    public IActionResult GetHistory(
        [FromQuery] string? query,
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        [FromQuery] int page = 1) =>
        Ok(new { items = Array.Empty<object>(), total = 0 });
}
