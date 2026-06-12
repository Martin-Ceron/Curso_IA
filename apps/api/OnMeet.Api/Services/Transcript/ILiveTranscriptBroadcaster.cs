namespace OnMeet.Api.Services.Transcript;

public interface ILiveTranscriptBroadcaster
{
    Task StartAsync(Guid meetId, CancellationToken cancellationToken = default);
    Task PauseAsync(Guid meetId, CancellationToken cancellationToken = default);
    Task StopAsync(Guid meetId, CancellationToken cancellationToken = default);
}
