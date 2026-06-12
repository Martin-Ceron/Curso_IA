namespace OnMeet.Persistence;

/// <summary>Fixed GUIDs for local E2E demo (logged on API startup).</summary>
public static class DevSeedIds
{
    public static readonly Guid HostUserId = Guid.Parse("11111111-1111-1111-1111-111111111101");
    public static readonly Guid ParticipantUserId = Guid.Parse("11111111-1111-1111-1111-111111111102");

    public static readonly Guid MeetReadyId = Guid.Parse("22222222-2222-2222-2222-222222222201");
    public static readonly Guid MeetProcessingId = Guid.Parse("22222222-2222-2222-2222-222222222202");
    public static readonly Guid MeetLiveId = Guid.Parse("22222222-2222-2222-2222-222222222203");

    public const string HostFirebaseUid = "dev-host";
}
