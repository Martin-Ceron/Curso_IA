namespace OnMeet.Api.Services.Transcript;

public interface ITranscriptService
{
    Task<bool> ApplyActionAsync(Guid meetId, Guid userId, string action, CancellationToken cancellationToken);
}
