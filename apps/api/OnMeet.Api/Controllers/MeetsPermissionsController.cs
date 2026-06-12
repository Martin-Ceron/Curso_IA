using Microsoft.AspNetCore.Mvc;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.Permissions;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Controllers;

[ApiController]
[Route("api/v1/meets/{meetId:guid}/permissions")]
public class MeetsPermissionsController(
    IPermissionService permissions,
    IUserContext userContext) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPermissions(Guid meetId, CancellationToken cancellationToken)
    {
        if (userContext.UserId is not { } userId)
            return Unauthorized();

        try
        {
            var result = await permissions.GetPermissionsAsync(meetId, userId, cancellationToken);
            if (result is null)
                return NotFound();
            return Ok(result);
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpPut]
    public async Task<IActionResult> UpdatePermissions(
        Guid meetId,
        [FromBody] UpdatePermissionsRequest request,
        CancellationToken cancellationToken)
    {
        if (userContext.UserId is not { } userId)
            return Unauthorized();

        try
        {
            var ok = await permissions.UpdatePermissionsAsync(meetId, userId, request, cancellationToken);
            if (!ok)
                return NotFound();
            return NoContent();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
