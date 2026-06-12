using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.History;

public interface IHistoryService
{
    Task<HistoryListResponseDto> GetHistoryAsync(
        Guid userId,
        string? query,
        DateTimeOffset? from,
        DateTimeOffset? to,
        int page,
        CancellationToken cancellationToken);
}
