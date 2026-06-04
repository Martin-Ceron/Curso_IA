using Microsoft.AspNetCore.SignalR;

namespace OnMeet.Api.Hubs;

public class MeetTranscriptHub : Hub
{
    public async Task JoinMeet(Guid meetId)
    {
        // TODO: validate Firebase JWT and TranscriptPermission.canViewLiveTranscript
        await Groups.AddToGroupAsync(Context.ConnectionId, meetId.ToString());
    }

    public async Task LeaveMeet(Guid meetId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, meetId.ToString());
    }
}
