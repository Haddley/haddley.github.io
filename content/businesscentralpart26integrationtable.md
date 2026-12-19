---
title: "Business Central"
part: 5
description: "Integration Tables"
date: "2024-12-22"
categories: ["Microsoft Dynamics","Business Central","Power Platform"]
tags: "integration-tables, power-platform, business-central, al-language"
hidden: false
slug: "businesscentralpart26integrationtable"
image: "/assets/images/businesscentralpart26integrationtable/posts-meta.svg"
---



In Dynamics 365 Business Central, an Integration Table is a specialized table used to facilitate the exchange of data between Business Central and external systems or services. These tables are often used in integration scenarios, such as connecting with Dynamics 365 Sales (CRM), Power Platform, or other third-party applications.

:::brain-power Before you read on
Customer orders live in Dataverse, and customers and items live in Business Central. How could a Business Central page show the orders and their items without copying all the data across?
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-165830-1361x723.webp)
*I clicked the Create AL Project button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-165901-1366x126.webp)
*I updated the project name*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-165953-1366x99.webp)
*I entered DataverseIntegration*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170040-1366x201.webp)
*I selected the most recent platform*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170247-591x115.webp)
*I selected the Microsoft cloud sandbox option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170326-1366x730.webp)
*I clicked the Copy & Open button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170355-1366x694.webp)
*I pasted the code*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170548-1361x728.webp)
*I selected Al: Download symbols*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170645-1366x724.webp)
*Symbols were downloaded*

:::no-dumb-questions
**Q: What is an integration table?**

A: A special table that lets Business Central exchange data with an external system. In this post, the tables are proxies for the Dataverse tables, so a Business Central page can show Dataverse rows.

**Q: What does the AL Table Proxy Generator do?**

A: I ran altpgen.exe with the application id and the Dataverse address, and it generated six AL files: AccountExt, ContactExt, Customer Order Line, Customer Order, TeamExt and UserExt. They describe the Dataverse tables in AL.

**Q: Why download symbols first?**

A: The AL project needs the symbols of the Business Central platform and base application so that the code can compile.
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-170906-1366x559.webp)
*Initially the Develop Power Platform Environment was configured to access the Production Business Central Environment*

:::watch-it Both ends must point at the same environment
My Develop Power Platform environment was first set up to reach the Production Business Central environment, while the AL project deployed to the Sandbox. Check that the Business Central environment on both sides is the one that you mean to use before you test.
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-172259-1366x464.webp)
*The Business Central AL project was configured to deploy to the Sandbox environment*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-172414-1366x526.webp)
*I clicked the Start Debugging menu option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-172524-1366x413.webp)
*The AL code paused when the line 13 breakpoint was hit*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-172604-1366x469.webp)
*I clicked continue and the message was displayed*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-172651-1366x726.webp)
*I deleted the HelloWorld.al file*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-174957-1366x657.webp)
*I navigated to the Azure portal to copy the Application (Client) Id*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-175103-1354x226.webp)
*I navigated to an app running the Power Platform to copy the https://XXX.crm.dynamics.com url*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-180333-1366x726.webp)
*I ran the The AL Table Proxy Generator tool (altpgen.exe) to generate 6 files. AccountExt.al, ContactExt.al, Customer Order Line.al, Customer Order.al, TeamExt.al and UserExt.alI updated the object number in the generated AccountExt.al, Customer Order.al, TeamExt.al and UserExt.al files*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-180933-1363x726.webp)
*I ran the New AL File Wizard*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-180956-1366x339.webp)
*I selected the Page option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-181135-1366x602.webp)
*I entered list page details. I clicked the Next button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-181412-1366x613.webp)
*I selected 5 fields*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-181456-1366x612.webp)
*I deployed the AL code*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-181722-1366x227.webp)
*I clicked the magnifying glass menu item and entered Customer Orders*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-181759-1366x564.webp)
*An error was generatedTable connection for table type CRM must be registered using RegisterTableConnection or cmdlet New-NAVTableConnection before it can be used.*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182056-1366x491.webp)
*I added an OnInit() trigger*

:::under-the-hood The first error
The Customer Orders page first failed with an error that said the table connection for table type CRM must be registered before it can be used. I added an OnInit() trigger to the page and ran it again, which gave another error, and then I ran the Dataverse Connection Setup wizard. The pages could only read Dataverse after the connection existed.
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182157-1366x509.webp)
*I navigated to the Customer Orders page again and received an error*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182227-1366x649.webp)
*I ran the Dataverse Connection Setup wizard*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182259-1366x647.webp)
*I accepted the conditions and clicked the Next button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182321-1366x602.webp)
*I selected the Develop Power Platform Environment*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182401-1366x637.webp)
*I clicked the Next button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182608-1366x642.webp)
*I clicked the Next button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182705-1366x652.webp)
*I clicked the Next button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182732-1366x651.webp)
*I clicked the Finish button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182803-1366x653.webp)
*I clicked the Yes button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182923-1366x576.webp)
*I clicked the magnifying glass menu item and entered Customer Orders*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-182957-1366x621.webp)
*I received an error message. Business Central was unable to access the Dataverse Customer Orders table*

:::pencil Connected, but access denied
After the wizard, the connection worked, but Business Central said it was unable to access the Dataverse Customer Orders table. What would you check next, and what did I change?

:::answer
I reviewed the roles that the Business Central integration application user had been given in Dataverse. I then updated the Business Central Dataverse Integration role, so that it had Full Access to the Customer Order table and to the Customer Order Line table. After that, the Customer Orders page displayed the rows.
:::
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183232-1366x654.webp)
*I reviewed the roles that the Business Central Integration Business Central t... application user had been assigned to*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183318-1365x658.webp)
*I updated the Business Central Dataverse Integration role*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183407-1366x633.webp)
*I selected the Customer Order table*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183438-1366x650.webp)
*I clicked the Permission Settings option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183504-1366x650.webp)
*I selected Full Access and clicked the Save button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183538-1366x654.webp)
*I selected the Customer Order Line table and clicked the Permission Settings option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183603-1366x652.webp)
*I selected Full Access and clicked the Save button*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183625-1366x183.webp)
*Any member of this role will now be able to access the Customer Order and Customer Order Line tables*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-183658-1366x589.webp)
*I selected the Customer Orders page*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-184013-1358x653.webp)
*The Dataverse Customer Orders were displayed*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-184427-1366x419.webp)
*I ran the New AL File Wizard again*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-184448-1366x280.webp)
*I selected the Table Extension option*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-184610-1365x599.webp)
*I wanted to create a Customer Order Extension*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-185026-1366x459.webp)
*I added a flow field to the generated Customer Order Integration table using the Customer Order Extension file*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-185128-1366x601.webp)
*I updated the Customer Orders page to display the Account Name flow field rather than the GUID value*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-185408-1365x359.webp)
*The Account column displayed the Account name*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-185506-1366x710.webp)
*I updated the Customer Orders page to disable Insert, Modify and Delete and to enable RefreshOnActivate*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190034-1365x462.webp)
*I ran the New AL File Wizard*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190151-1366x695.webp)
*I ran the New AL File Wizard to create a Card page*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190323-1363x698.webp)
*I selected the fields I wanted to display*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190746-1366x720.webp)
*I added an OnDrillDown() trigger to the Customer Order's Name field*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190849-1362x427.webp)
*I clicked on a Customer Order*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-190913-1357x506.webp)
*The Customer Order Card was displayed*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-191102-1366x476.webp)
*I added a DataCaptionFields value to the Customer Order (Extension)*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-191202-1361x453.webp)
*I reviewed the updated Card page*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-234528-1366x616.webp)
*I added entity dyn365bc_Item_v2_0. I need to add this entity to ensure that the hadd_Item field is added to the generated Customer Order Lines Integration table.*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-234634-1366x726.webp)
*I updated the object number*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-234826-1366x595.webp)
*I added a Customer Order Lines ListPart*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-234952-1366x589.webp)
*I added Name, Item (GUID) and Quantity fields to the ListPart*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-235233-1366x728.webp)
*I noticed that hadd_Item is a GUID*

:::under-the-hood A GUID is not an item
Each order line in Dataverse stores its item as a GUID. That is not much use on a page, so I used the GUID to look up the matching record in the Business Central Item table, and then showed the item's details and a calculated Amount. That is the benefit of an integration table: Business Central can join its own data to the Dataverse rows.
:::

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-235644-1366x591.webp)
*I added the ListPart to the Customer Order Card*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-22-235839-1366x691.webp)
*The Customer Order Line details are displayed*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-23-063651-1366x727.webp)
*I updated the Customer Order Lines ListPart to lookup Item details. I was able to use the hadd_Item GUID to lookup records in the Business Central Item table.*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-23-064849-1366x728.webp)
*Item details and a calculated Amount value are displayed*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-23-115408-1366x726.webp)
*I added a GetTotalAmount() procedure*

![](assets/images/businesscentralpart26integrationtable/screenshot-2024-12-23-115803-1364x664.webp)
*The Total Amount field was displayed on the Customer Order Card*


```al
page 50100 "Customer Orders"
{
    ApplicationArea = All;
    Caption = 'Customer Orders';
    PageType = List;
    SourceTable = "CDS hadd_CustomerOrder";
    UsageCategory = Lists;

    InsertAllowed = false;
    ModifyAllowed = false;
    DeleteAllowed = false;

    RefreshOnActivate = true;

    layout
    {
        area(Content)
        {
            repeater(General)
            {
                field(hadd_Name; Rec.hadd_Name)
                {
                    ToolTip = 'Specifies the value of the Name field.', Comment = '%';

                    trigger OnDrillDown()
                    var
                        CustomerOrderPage: Page "Customer Order";
                        CustomerOrder: Record "CDS hadd_CustomerOrder";
                    begin
                        if CustomerOrder.Get(Rec.hadd_CustomerOrderId) then begin
                            CustomerOrder.SystemId := Rec.hadd_CustomerOrderId;
                            CustomerOrderPage.SetRecord(CustomerOrder);
                            CustomerOrderPage.Run();
                        end;
                    end;
                }
                field("Account Name"; Rec."Account Name")
                {
                    ToolTip = 'Specifies the value of the Account field.', Comment = '%';
                }
                field(hadd_RequestedDeliveryDate; Rec.hadd_RequestedDeliveryDate)
                {
                    ToolTip = 'Specifies the value of the Requested Delivery Date field.', Comment = '%';
                }
                field(statecode; Rec.statecode)
                {
                    ToolTip = 'Specifies the value of the Status field.', Comment = '%';
                }
                field(statuscode; Rec.statuscode)
                {
                    ToolTip = 'Specifies the value of the Status Reason field.', Comment = '%';
                }
            }
        }
    }

    trigger OnInit()
    begin
        Codeunit.Run(Codeunit::"CRM Integration Management");
    end;

}
```

## Tab-Ext50105.CustomerOrderExt.al

```al
tableextension 50105 "Customer Order Ext" extends "CDS hadd_CustomerOrder"
{
    DataCaptionFields = hadd_Name, "Account Name";

    fields
    {
        field(50100; "Account Name"; Text[160])
        {
            Caption = 'Account';
            FieldClass = FlowField;
            CalcFormula = lookup("CRM Account".Name where(AccountId = field(hadd_Account)));
        }
    }
}
```

## Pag50102.CustomerOrderLines.al

```al
page 50102 "Customer Order Lines"
{
    ApplicationArea = All;
    Caption = 'Customer Order Lines';
    PageType = ListPart;
    SourceTable = "CDS hadd_CustomerOrderLine";

    layout
    {
        area(Content)
        {
            repeater(General)
            {
                field(hadd_Name; Rec.hadd_Name)
                {
                    ToolTip = 'Specifies the value of the Name field.', Comment = '%';
                }
                /*field(hadd_Item; Rec.hadd_Item)
                {
                    ToolTip = 'Specifies the value of the Item field.', Comment = '%';
                }*/
                field(ItemNo; GetItemNo()) //Rec.wiise_ItemNo)
                {
                    Caption = 'No.';
                }
                field(ItemDescription; GetItemDescription())
                {
                    Caption = 'Description';
                }
                field(ItemCategoryCode; GetItemCategoryCode()) //Rec.wiise_ItemCategoryCode)
                {
                    Caption = 'Category';
                }
                field("Unit Price"; GetUnitPrice())
                {
                    Caption = 'Unit Price';
                }
                field(hadd_Quantity; Rec.hadd_Quantity)
                {
                    ToolTip = 'Specifies the value of the Quantity field.', Comment = '%';
                }
                field("Unit of Measure"; GetUnitOfMeasure())
                {
                    Caption = 'Unit of Measure';
                }

                field("Amount"; GetAmount())
                {

                }
            }
        }
    }

    local procedure GetItemDescription(): Text[100]
    var
        Item: Record Item;
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then
            exit(Item.Description)
        else
            exit('')
    end;

    local procedure GetItemNo(): Text[20]
    var
        Item: Record Item;
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then
            exit(Item."No.")
        else
            exit('')
    end;

    local procedure GetItemCategoryCode(): Code[20]
    var
        Item: Record Item;
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then
            exit(Item."Item Category Code")
        else
            exit('')
    end;

    local procedure GetUnitPrice(): Decimal
    var
        Item: Record Item;
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then
            exit(Item."Unit Price")
        else
            Error('Price not found');
    end;

    local procedure GetUnitOfMeasure(): Text[50]
    var
        Item: Record Item;
        Unit: Record "Unit of Measure";
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then begin
            if Unit.GetBySystemId(Item."Unit of Measure Id") then
                exit(Unit.Description)
            else
                exit('')
        end;
        exit('');
    end;

    local procedure GetAmount(): Decimal
    var
        Item: Record Item;
    begin
        if Item.GetBySystemId(Rec.hadd_Item) then
            exit(Item."Unit Price" * Rec.hadd_Quantity)
        else
            Error('Price not found');
    end;

}
```

## Pag50101.CustomerOrder.al

```al
page 50101 "Customer Order"
{
    ApplicationArea = All;
    Caption = 'Customer Order';
    PageType = Card;
    SourceTable = "CDS hadd_CustomerOrder";

    layout
    {
        area(Content)
        {
            group(General)
            {
                Caption = 'General';

                field(hadd_Name; Rec.hadd_Name)
                {
                    ToolTip = 'Specifies the value of the Name field.', Comment = '%';
                }
                field("Account Name"; Rec."Account Name")
                {
                    ToolTip = 'Specifies the value of the Account field.', Comment = '%';
                }
                field(hadd_RequestedDeliveryDate; Rec.hadd_RequestedDeliveryDate)
                {
                    ToolTip = 'Specifies the value of the Requested Delivery Date field.', Comment = '%';
                }
                field(statecode; Rec.statecode)
                {
                    ToolTip = 'Specifies the value of the Status field.', Comment = '%';
                }
                field(statuscode; Rec.statuscode)
                {
                    ToolTip = 'Specifies the value of the Status Reason field.', Comment = '%';
                }

                field("Total Amount"; GetTotalAmount())
                {

                }
            }

            part("Customer Order Lines"; "Customer Order Lines")
            {
                SubPageLink = "hadd_Order" = FIELD("hadd_CustomerOrderId");
            }

        }
    }


    local procedure GetTotalAmount(): Decimal
    var
        Item: Record Item;
        OrderLine: Record "CDS hadd_CustomerOrderLine";
        TotalAmount: Decimal;
    begin
        TotalAmount := 0;

        OrderLine.SetRange(OrderLine.hadd_Order, Rec."hadd_CustomerOrderId");

        if OrderLine.FindSet() then
            repeat
                if Item.GetBySystemId(OrderLine.hadd_Item) then
                    TotalAmount += Item."Unit Price" * OrderLine.hadd_Quantity;
            until OrderLine.Next() = 0;

        exit(TotalAmount);
    end;


    trigger OnInit()
    begin
        Codeunit.Run(Codeunit::"CRM Integration Management");
    end;

}
```

:::test-drive Try it yourself
1. Generate the table proxies for your own Dataverse tables with altpgen.exe.
2. Create a list page, deploy it, and run the Dataverse Connection Setup wizard.
3. Give the integration role access to the tables, and open the page.
4. Add a flow field so that a GUID column shows a name instead.
:::

:::bullet-points Recap
- An integration table lets Business Central read and show Dataverse data without copying it.
- The AL Table Proxy Generator produced AL files for the Dataverse tables.
- The page needed the Dataverse connection to be registered, and the integration role needed access to the tables.
- A flow field and an item lookup turned GUIDs into names, amounts and a total.
:::
