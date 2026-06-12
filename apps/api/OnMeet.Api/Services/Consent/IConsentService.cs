using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Consent;

public interface IConsentService
{
    Task<bool> HasConsentAsync(Guid userId, CancellationToken cancellationToken);
    Task<ConsentResponseDto> RecordConsentAsync(Guid userId, string copyVersion, CancellationToken cancellationToken);
}
