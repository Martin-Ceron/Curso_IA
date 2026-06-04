using OnMeet.Persistence;
using OnMeet.Worker.Services;
using OnMeet.Worker.Workers;

var builder = Host.CreateApplicationBuilder(args);

builder.Services.AddOnMeetPersistence(builder.Configuration);
builder.Services.AddScoped<SummaryProcessor>();
builder.Services.AddHostedService<SummaryJobWorker>();

var host = builder.Build();
host.Run();
