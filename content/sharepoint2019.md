---
title: "SharePoint 2019"
description: "Azure Portal"
date: "2022-12-31"
categories: ["Microsoft 365"]
tags: "sharepoint-2019, azure, on-premises, portal"
slug: "sharepoint2019"
image: "/assets/images/sharepoint2019/posts-meta.svg"
---


I logged into Azure Portal

I selected 'SharePoint Server 2019 Trial' in Marketplace

I added Active Directory role

I added SQL Server

I ran the SharePoint Configuration Wizard

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.29.53-pm-1836x1074.webp)
*Azure Portal*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.30.34-pm-1836x435.webp)
*I entered 'SharePoint' into search*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.31.05-pm-1836x721.webp)
*I used 'see all' link to view the SharePoint related Marketplace items*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.31.23-pm-1836x627.webp)
*I selected the 'SharePoint Server Trial' card*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.31.36-pm-1836x597.webp)
*I selected the 'SharePoint Server 2019 Trial' item*


## Active Directory and SQL Server

The SharePoint Server 2019 Trial overview explains that: 

"You can set-up Active Directory and SQL Server required for your SharePoint farm by provisioning additional virtual machines".

In this case I wanted to install Active Directory, SQL Server and SharePoint on a single server.

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.32.31-pm-1836x972.webp)
*I created a new Azure Resource Group 'sharepoint-rg'*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.33.08-pm-1836x967.webp)
*I named the new virtual machine 'sharepoint-vm'*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.34.02-pm-1836x965.webp)
*I specified an administrator user name 'sharepoint_admin'*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.34.55-pm-1836x965.webp)
*I selected 'Review + Create'*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.35.12-pm-1836x972.webp)
*I clicked Create*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.41.48-pm-1836x969.webp)
*I navigated to the virtual machine and selected Connect*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.42.43-pm-1836x972.webp)
*I selected 'Download RDP File' (Remote Desktop Protocol)*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.42.59-pm-1836x976.webp)
*I opened the downloaded file with the Microsoft Remote Desktop application*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.43.38-pm-868x460.webp)
*I provided the Administrator credentials*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.45.00-pm-1836x1149.webp)
*SharePoint was installed*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.47.38-pm-1836x1150.webp)
*I clicked the 'Add roles and features' link*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.47.57-pm-1570x1120.webp)
*I clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.48.12-pm-1566x1112.webp)
*I left 'Role-based...' selected and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.48.25-pm-1570x1116.webp)
*I selected the local server*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.48.51-pm-1576x1114.webp)
*I selected the 'Active Directory Domain Services' option and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.49.11-pm-1566x1112.webp)
*I reviewed the dependencies and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.49.52-pm-1564x1112.webp)
*I reviewed the features that would be installed and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.50.03-pm-1572x1120.webp)
*I reviewed the AD DS summary and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.50.14-pm-1570x1114.webp)
*I clicked install*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.50.29-pm-1564x1110.webp)
*I clicked close*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-2.50.54-pm-1836x327.webp)
*I reviewed the install progress*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.09.11-pm-1836x325.webp)
*I saw that a restart was required*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.09.26-pm-1284x444.webp)
*I restarted the server*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.14.44-pm-1836x331.webp)
*I needed to promote the server to a domain controller*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.15.01-pm-1514x1110.webp)
*I started the Active Directory Domain Services Configuration Wizard*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.15.34-pm-1512x1116.webp)
*I selected new forest and entered a root domain name 'sharepoint.haddley.com'*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.16.31-pm-1512x1114.webp)
*I provided a DSRM password*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.16.52-pm-1512x1110.webp)
*I ignored the DNS warning*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.17.17-pm-1512x1116.webp)
*I reviewed the suggested NetBIOS domain name 'SHAREPOINT' and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.17.37-pm-1518x1118.webp)
*I reviewed the suggested folders and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.17.51-pm-1514x1114.webp)
*I reviewed the summary and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.18.17-pm-1512x1112.webp)
*I reviewed the warnings and clicked install*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.19.16-pm-1616x1112.webp)
*The server restarted*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.20.45-pm-868x466.webp)
*I logged into the virtual machine*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.42.51-pm-1386x996.webp)
*I deselected the 'Google Update' services*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.44.35-pm-1836x1075.webp)
*There were no errors in the Server Manager Dashboard*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.45.51-pm-1836x1341.webp)
*I downloaded SQL Server Developer Edition from https://www.microsoft.com/en-us/sql-server/sql-server-downloads*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.46.10-pm-1684x1340.webp)
*I installed SQL Server*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-3.58.19-pm-1684x1338.webp)
*I installed the SSMS management application from https://aka.ms/ssmsfullsetup*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.07.11-pm-1372x1122.webp)
*SSMS installed*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.07.25-pm-1836x956.webp)
*I confirmed that the SQL Server command line application sqlcmd was working*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.08.12-pm-982x514.webp)
*I started the SharePoint 2019 Products Configuration Wizard*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.08.38-pm-1230x1062.webp)
*I clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.08.52-pm-1232x1060.webp)
*I clicked Yes*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.09.05-pm-1226x1060.webp)
*I selected 'Create a new farm' and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.10.47-pm-1230x1058.webp)
*I entered the local server's name as the database server and provided the administrator's credentials*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.11.11-pm-1228x1068.webp)
*I provided a passphrase*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.11.23-pm-1228x1062.webp)
*I selected the Single-Server Farm option and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.11.37-pm-1236x1062.webp)
*I accepted the suggested (random) administration site port number 9728*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.11.49-pm-1230x1058.webp)
*I reviewed the settings and clicked next*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.11.59-pm-1234x1060.webp)
*I waited for the wizard to run*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.25.34-pm-1226x1058.webp)
*The configuration wizard finished*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.29.04-pm-1806x1188.webp)
*I navigated to the Central Administration site*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.29.18-pm-1806x1178.webp)
*I specified that all of the SharePoint Services should run as the same administrator account*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.29.52-pm-1802x1182.webp)
*I waited*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.39.59-pm-1836x1349.webp)
*I was able to access the Central Administration site*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.52.04-pm-1518x776.webp)
*I created a 'Home' Site Collection*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.52.55-pm-1836x1325.webp)
*I selected the 'Team Site' template*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-4.53.53-pm-1836x1321.webp)
*I provided the administrator account name*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.35.17-pm-1836x1066.webp)
*I was able to navigate to the Team Site*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.38.42-pm-872x758.webp)
*I added Test 1 and Test 2 user accounts*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.39.17-pm-864x756.webp)
*I provided a password*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.40.06-pm-1836x1062.webp)
*I reviewed Team Site permissions*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.40.38-pm-1836x1071.webp)
*I clicked the Share site button*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.40.53-pm-1836x1067.webp)
*I shared the Team Site with the Test 1 and Test 2 users*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.41.16-pm-1836x1064.webp)
*The Test 1 and Test 2 users could view and edit items in the Team Site*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.41.44-pm-1836x919.webp)
*The Site permission update was saved*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.44.16-pm-1836x771.webp)
*I updated the virtual machine's public dns details*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.44.27-pm-1836x180.webp)
*I saved the update*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.45.44-pm-1836x436.webp)
*I navigated to the Team Site from my laptop using the dns address*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.46.08-pm-1836x452.webp)
*I entered the administrator credentials*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.46.22-pm-1836x583.webp)
*I was able to access the Team Site as the administrator*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.47.15-pm-1836x435.webp)
*I switched to incognito mode and logged in as user Test 1*

![](assets/images/sharepoint2019/screen-shot-2022-12-31-at-5.47.34-pm-1836x1073.webp)
*I was able to access the Team Site as user Test 1*

![](assets/images/sharepoint2019/screen-shot-2023-01-02-at-10.22.43-am-1836x1089.webp)
*Cost analysis*
## References

- [SharePoint Server in Microsoft Azure](https://learn.microsoft.com/en-us/sharepoint/administration/sharepoint-server-in-microsoft-azure)