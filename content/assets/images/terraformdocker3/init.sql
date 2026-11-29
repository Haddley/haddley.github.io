IF DB_ID(N'ShopDemo') IS NULL
    CREATE DATABASE ShopDemo;
GO

USE ShopDemo;
GO

IF OBJECT_ID(N'dbo.Visits', N'U') IS NULL
    CREATE TABLE dbo.Visits (
        Instance   nvarchar(64) NOT NULL PRIMARY KEY,
        VisitCount int          NOT NULL
    );
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Products (
        Id    int IDENTITY(1,1) PRIMARY KEY,
        Name  nvarchar(100) NOT NULL,
        Price decimal(10,2) NOT NULL
    );

    INSERT dbo.Products (Name, Price) VALUES
        (N'Garden gloves', 12.50),
        (N'Watering can',  24.00),
        (N'Tomato seeds',   4.20),
        (N'Compost 20 L',   9.80);
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_RecordVisit
    @Instance nvarchar(64)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE dbo.Visits
       SET VisitCount = VisitCount + 1
     WHERE Instance = @Instance;

    IF @@ROWCOUNT = 0
        INSERT dbo.Visits (Instance, VisitCount) VALUES (@Instance, 1);
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetVisitSummary
AS
BEGIN
    SET NOCOUNT ON;

    SELECT COALESCE(Instance, N'Total') AS Instance,
           SUM(VisitCount)              AS VisitCount
      FROM dbo.Visits
     GROUP BY ROLLUP (Instance)
     ORDER BY GROUPING(Instance), Instance;
END
GO

CREATE OR ALTER PROCEDURE dbo.usp_GetProducts
AS
BEGIN
    SET NOCOUNT ON;

    SELECT Name, Price
      FROM dbo.Products
     ORDER BY Price DESC;
END
GO
