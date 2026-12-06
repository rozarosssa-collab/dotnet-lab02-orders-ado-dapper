-- Ідемпотентний сід довідкових даних

IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE Name = N'Кавомашини')
    INSERT INTO dbo.Categories (Name) VALUES (N'Кавомашини');

IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE Name = N'Кава')
    INSERT INTO dbo.Categories (Name) VALUES (N'Кава');
GO

DECLARE @Machines INT = (SELECT Id FROM dbo.Categories WHERE Name = N'Кавомашини');
DECLARE @Coffee   INT = (SELECT Id FROM dbo.Categories WHERE Name = N'Кава');

IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE Sku = 'ESP-001')
    INSERT INTO dbo.Products (Sku, Name, Description, Price, StockQuantity, CategoryId, RoastLevel)
    VALUES ('ESP-001', N'Еспресо-машина', N'Напівавтоматична, 15 бар', 7499.00, 12, @Machines, '');

IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE Sku = 'BEAN-100')
    INSERT INTO dbo.Products (Sku, Name, Description, Price, StockQuantity, CategoryId, RoastLevel)
    VALUES ('BEAN-100', N'Кавові зерна, 1 кг', N'Арабіка, середнє обсмаження', 549.50, 150, @Coffee, 'medium');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Tags WHERE Name = N'новинка')
    INSERT INTO dbo.Tags (Name) VALUES (N'новинка');
GO
