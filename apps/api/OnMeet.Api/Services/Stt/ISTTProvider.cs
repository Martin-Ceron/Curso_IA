using OnMeet.Contracts.Dtos;

namespace OnMeet.Api.Services.Stt;

public interface ISTTStreamingSession : IAsyncDisposable
{
    Task SendAudioAsync(ReadOnlyMemory<byte> pcm, CancellationToken cancellationToken);
    IAsyncEnumerable<TranscriptSegmentDto> ReadSegmentsAsync(CancellationToken cancellationToken);
}

public record LiveSessionOptions(Guid MeetId, string? Language);

public interface ISTTProvider
{
    Task<ISTTStreamingSession> OpenLiveSessionAsync(LiveSessionOptions options, CancellationToken cancellationToken);
}
