using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace OnMeet.Persistence;

public sealed class OnMeetDbContextFactory : IDesignTimeDbContextFactory<OnMeetDbContext>
{
    public OnMeetDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<OnMeetDbContext>();
        optionsBuilder.UseNpgsql(
            Environment.GetEnvironmentVariable("ONMEET_CONNECTION")
            ?? "Host=localhost;Port=5432;Database=onmeet;Username=onmeet;Password=onmeet");
        return new OnMeetDbContext(optionsBuilder.Options);
    }
}
