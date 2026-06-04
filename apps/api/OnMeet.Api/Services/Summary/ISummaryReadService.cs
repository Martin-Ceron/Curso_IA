using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Summary;

public interface ISummaryReadService
{
    Task<MeetSummaryResponseDto?> GetSummaryAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<SummaryStatusResponseDto?> GetStatusAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<string?> BuildDownloadTextAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
}
