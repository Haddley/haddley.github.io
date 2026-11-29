using System.Data;
using System.Net;
using System.Text;
using Microsoft.Data.SqlClient;

var app = WebApplication.CreateBuilder(args).Build();

var title = Environment.GetEnvironmentVariable("SITE_TITLE") ?? "Hello";
var color = Environment.GetEnvironmentVariable("SITE_COLOR") ?? "#2563eb";
var connectionString = Environment.GetEnvironmentVariable("DB_CONNECTION") ?? "";
var healthy = true;
var version = "1.2.0";
var environment = Environment.GetEnvironmentVariable("ENVIRONMENT") ?? "unknown";

app.MapGet("/", async () =>
{
    if (!healthy)
        return Results.StatusCode(500);

    var visits = new StringBuilder();
    var products = new StringBuilder();
    string? error = null;

    try
    {
        await using var conn = new SqlConnection(connectionString);
        await conn.OpenAsync();

        await using (var cmd = new SqlCommand("dbo.usp_RecordVisit", conn) { CommandType = CommandType.StoredProcedure })
        {
            cmd.Parameters.AddWithValue("@Instance", Environment.MachineName);
            await cmd.ExecuteNonQueryAsync();
        }

        await using (var cmd = new SqlCommand("dbo.usp_GetVisitSummary", conn) { CommandType = CommandType.StoredProcedure })
        await using (var reader = await cmd.ExecuteReaderAsync())
        {
            while (await reader.ReadAsync())
                visits.Append($"<tr><td>{WebUtility.HtmlEncode(reader.GetString(0))}</td><td>{reader.GetInt32(1)}</td></tr>");
        }

        await using (var cmd = new SqlCommand("dbo.usp_GetProducts", conn) { CommandType = CommandType.StoredProcedure })
        await using (var reader = await cmd.ExecuteReaderAsync())
        {
            while (await reader.ReadAsync())
                products.Append($"<tr><td>{WebUtility.HtmlEncode(reader.GetString(0))}</td><td>${reader.GetDecimal(1):0.00}</td></tr>");
        }
    }
    catch (Exception ex)
    {
        error = ex.Message;
    }

    var body = error is null
        ? $"""
          <div class="card"><b>Visits per container</b>
            <table>{visits}</table></div>
          <div class="card"><b>Products (prices in AUD)</b>
            <table>{products}</table></div>
          """
        : $"""<div class="card">Database error: {WebUtility.HtmlEncode(error)}</div>""";

    return Results.Content($$"""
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
    table { margin-top: 8px; border-collapse: collapse; }
    td { padding: 2px 24px 2px 0; }
  </style>
</head>
<body>
  <header><h1>{{title}}</h1></header>
  <main>
    <div class="card">Environment: <b>{{environment}}</b> &nbsp; Site version: <b>{{version}}</b> &nbsp; Served by pod: <b>{{Environment.MachineName}}</b></div>
    <div class="card" style="background:#fef3c7;border:2px solid #d97706;font-size:20px;font-weight:700;">New: free delivery on orders over $50</div>
    {{body}}
  </main>
</body>
</html>
""", "text/html");
});

app.MapGet("/healthz", () => healthy ? Results.Ok("ok") : Results.StatusCode(500));

app.MapGet("/break", () =>
{
    healthy = false;
    return Results.Ok("this copy is now broken");
});

app.Run();
