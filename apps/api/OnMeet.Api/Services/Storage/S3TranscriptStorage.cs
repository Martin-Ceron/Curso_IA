namespace OnMeet.Api.Services.Storage;

public sealed class S3TranscriptStorage : ITranscriptStorage
{
    public Task<string> SaveTranscriptAsync(Guid meetId, string jsonContent, CancellationToken cancellationToken)
    {
        throw new NotImplementedException("S3 transcript storage — implement in MVP sprint.");
    }

    public Task<string> GetDownloadUrlAsync(Guid meetId, CancellationToken cancellationToken)
    {
        throw new NotImplementedException("S3 presigned URL — implement in MVP sprint.");
    }
}
