using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Requests;

namespace OnMeet.Api.Services.Permissions;

public interface IPermissionService
{
    Task<PermissionsListResponseDto?> GetPermissionsAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<bool> UpdatePermissionsAsync(Guid meetId, Guid userId, UpdatePermissionsRequest request, CancellationToken cancellationToken);
}
