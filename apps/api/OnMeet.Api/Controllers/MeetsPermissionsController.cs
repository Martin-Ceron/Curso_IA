using Microsoft.AspNetCore.Mvc;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/permissions")]
public class MeetsPermissionsController : ControllerBase
{
    [HttpGet]
    public IActionResult GetPermissions(Guid meetId) =>
        StatusCode(StatusCodes.Status501NotImplemented);

    [HttpPut]
    public IActionResult UpdatePermissions(Guid meetId, [FromBody] UpdatePermissionsRequest request) =>
        StatusCode(StatusCodes.Status501NotImplemented);
}
