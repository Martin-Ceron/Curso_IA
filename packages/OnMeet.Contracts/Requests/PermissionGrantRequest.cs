using OnMeet.Contracts.Enums;

namespace OnMeet.Contracts.Requests;

public record PermissionGrantDto(Guid UserId, AccessLevel AccessLevel);

public record UpdatePermissionsRequest(IReadOnlyList<PermissionGrantDto> Grants);
