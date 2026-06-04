using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace OnMeet.Persistence;

public static class PersistenceServiceExtensions
{
    public static IServiceCollection AddOnMeetPersistence(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var useInMemory = configuration.GetValue("UseInMemoryDatabase", false);

        services.AddDbContext<OnMeetDbContext>(options =>
        {
            if (useInMemory)
            {
                options.UseInMemoryDatabase("onmeet-dev");
            }
            else
            {
                var connectionString = configuration.GetConnectionString("OnMeet")
                    ?? throw new InvalidOperationException("Connection string 'OnMeet' is required.");
                options.UseNpgsql(connectionString);
            }
        });

        services.AddScoped<IDbInitializer, DbInitializer>();
        services.AddSingleton<Services.ILLMProvider, Services.StubLlmProvider>();
        return services;
    }
}
