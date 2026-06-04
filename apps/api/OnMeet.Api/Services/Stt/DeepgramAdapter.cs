using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Stt;

public sealed class DeepgramAdapter : ISTTProvider
{
    public Task<ISTTStreamingSession> OpenLiveSessionAsync(LiveSessionOptions options, CancellationToken cancellationToken)
    {
        throw new NotImplementedException("Deepgram live STT — implement in MVP sprint.");
    }
}

internal sealed class DeepgramStreamingSessionStub : ISTTStreamingSession
{
    public Task SendAudioAsync(ReadOnlyMemory<byte> pcm, CancellationToken cancellationToken) =>
        Task.CompletedTask;

    public async IAsyncEnumerable<TranscriptSegmentDto> ReadSegmentsAsync(
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken)
    {
        await Task.CompletedTask;
        yield break;
    }

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;
}
