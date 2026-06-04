using OnMeet.Contracts.Dtos;
using OnMeet.Contracts.Enums;

namespace OnMeet.Api.Services.Summary;

public sealed class OpenAiLlmProviderStub : ILLMProvider
{
    public Task<SummaryDto> GenerateSummaryAsync(Guid meetId, string transcriptText, CancellationToken cancellationToken)
    {
        throw new NotImplementedException("LLM summary generation — implement in MVP sprint.");
    }
}
