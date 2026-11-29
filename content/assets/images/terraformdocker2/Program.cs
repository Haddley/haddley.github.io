var app = WebApplication.CreateBuilder(args).Build();

var title = Environment.GetEnvironmentVariable("SITE_TITLE") ?? "Hello";
var color = Environment.GetEnvironmentVariable("SITE_COLOR") ?? "#2563eb";
var version = "2.0";

app.MapGet("/", () => Results.Content($$"""
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>{{title}}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #f4f6f8; }
    header { background: {{color}}; color: white; padding: 32px 40px; }
    main { padding: 24px 40px; }
    .card { background: white; border-radius: 8px; padding: 16px 20px; margin-bottom: 16px; }
  </style>
</head>
<body>
  <header><h1>{{title}}</h1></header>
  <main>
    <div class="card">Site version: <b>{{version}}</b></div>
    <div class="card">Served by container: <b>{{Environment.MachineName}}</b></div>
    <div class="card">New in 2.0: free delivery on orders over $50</div>
  </main>
</body>
</html>
""", "text/html"));

app.Run();
