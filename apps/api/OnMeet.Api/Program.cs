using OnMeet.Api.Hubs;
using OnMeet.Api.Middleware;
using OnMeet.Api.Services.Stt;
using OnMeet.Api.Services.Storage;
using OnMeet.Api.Services.Summary;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();
builder.Services.AddSignalR();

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
builder.Services.AddSingleton<ILLMProvider, OpenAiLlmProviderStub>();
builder.Services.AddSingleton<SummaryService>();

var app = builder.Build();

app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("WebApp");
app.UseAuthorization();

app.MapHealthChecks("/health");
app.MapControllers();
app.MapHub<MeetTranscriptHub>("/hubs/meet-transcript");

app.Run();
