using OnMeet.Api.Hubs;
using OnMeet.Api.Middleware;
using OnMeet.Api.Authorization;
using OnMeet.Api.Services.Auth;
using OnMeet.Api.Services.Consent;
using OnMeet.Api.Services.History;
using OnMeet.Api.Services.Permissions;
using OnMeet.Api.Services.Stt;
using OnMeet.Api.Services.Storage;
using OnMeet.Api.Services.Summary;
using OnMeet.Api.Services.Transcript;
using OnMeet.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter(
                System.Text.Json.JsonNamingPolicy.CamelCase));
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();
builder.Services.AddSignalR();
builder.Services.AddHttpContextAccessor();

builder.Services.AddOnMeetPersistence(builder.Configuration);

builder.Services.AddScoped<IUserContext, UserContext>();
builder.Services.AddScoped<IMeetAuthorizationService, MeetAuthorizationService>();
builder.Services.AddScoped<ISummaryReadService, SummaryReadService>();
builder.Services.AddScoped<ISummaryJobService, SummaryJobService>();
builder.Services.AddScoped<SummaryService>();
builder.Services.AddScoped<ITranscriptService, TranscriptService>();
builder.Services.AddScoped<ITranscriptReadService, TranscriptReadService>();
builder.Services.AddScoped<IHistoryService, HistoryService>();
builder.Services.AddScoped<IPermissionService, PermissionService>();
builder.Services.AddScoped<IConsentService, ConsentService>();
builder.Services.AddSingleton<ILiveTranscriptBroadcaster, StubLiveTranscriptBroadcaster>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("WebApp", policy =>
    {
        policy.WithOrigins(
                builder.Configuration.GetSection("Cors:Origins").Get<string[]>()
                ?? ["http://localhost:5173"])
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddSingleton<ISTTProvider, DeepgramAdapter>();
builder.Services.AddSingleton<ITranscriptStorage, S3TranscriptStorage>();

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseMiddleware<DevAuthMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();

    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<IDbInitializer>().InitializeAsync();
}

app.UseHttpsRedirection();
app.UseCors("WebApp");
app.UseAuthorization();

app.MapHealthChecks("/health");
app.MapControllers();
app.MapHub<MeetTranscriptHub>("/hubs/meet-transcript");

app.Run();
