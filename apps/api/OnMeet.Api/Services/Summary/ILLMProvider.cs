using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Summary;

public interface ILLMProvider
{
    Task<SummaryDto> GenerateSummaryAsync(Guid meetId, string transcriptText, CancellationToken cancellationToken);
}
