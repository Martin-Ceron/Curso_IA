using OnMeet.Worker.Services;
using OnMeet.Worker.Workers;

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddSingleton<SummaryProcessor>();
builder.Services.AddHostedService<SummaryJobWorker>();

var host = builder.Build();
host.Run();
