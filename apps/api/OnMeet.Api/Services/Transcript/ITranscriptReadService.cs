using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Transcript;

public interface ITranscriptReadService
{
    Task<TranscriptStatusResponseDto?> GetStatusAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<TranscriptDto?> GetTranscriptAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
    Task<string?> BuildDownloadTextAsync(Guid meetId, Guid userId, CancellationToken cancellationToken);
}
