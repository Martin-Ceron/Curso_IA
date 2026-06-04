namespace OnMeet.Api.Services.Storage;

public interface ITranscriptStorage
{
    Task<string> SaveTranscriptAsync(Guid meetId, string jsonContent, CancellationToken cancellationToken);
    Task<string> GetDownloadUrlAsync(Guid meetId, CancellationToken cancellationToken);
}
