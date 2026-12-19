---
title: "NuGet C#"
description: "Create, publish and consume a NuGet package using C#."
date: "2021-02-27"
categories: [".NET","DevOps"]
tags: "nuget, c-sharp, package, dotnet"
slug: "nuget"
image: "/assets/images/nuget/posts-meta.svg"
---



## Recursion

*When a function is called, the computer must "remember" the place it was called from... so that it can return to that location with the result once the call is complete. Typically, this information is saved on the call stack... For tail calls, there is no need to remember the caller...*

[https://en.wikipedia.org/wiki/Tail_call](https://en.wikipedia.org/wiki/Tail_call)

Some interpreters (and compilers) eliminate the stack frame creation and destruction work when they recognize tail recursion.


## C#

I added a "**HaddleyOffice365.dotnet-factorial**" package to NuGet.org.

NuGet is the package manager for .NET.

I started by creating a **dotnet-factorial** repository in the https://github.com/**HaddleyOffice365** profile.

![](assets/images/nuget/screen-shot-2021-03-01-at-5.09.52-pm-788x908.webp)
*New repository will be named dotnet-factorial*

![](assets/images/nuget/screen-shot-2021-02-28-at-1.10.13-pm-1048x348.webp)
*Publish to GitHub*

![](assets/images/nuget/screen-shot-2021-02-28-at-1.11.02-pm-1026x236.webp)
*Open in Visual Studio Code*


## Create a .NET solution and the .NET projects

I created a dotnet solution.

**$ dotnet new sln**

I created a class library project and added it to the solution.

**$ dotnet new classlib -o dotnet-factorial
$ dotnet sln add ./dotnet-factorial/dotnet-factorial.csproj**

I created a test project and added it to the solution.

**$ dotnet new mstest -o unittests
$ dotnet sln add ./unittests/unittests.csproj**

I added a reference from the unit tests project to the factorial project.

**$ dotnet add  ./unittests/unittests.csproj reference ./dotnet-factorial/dotnet-factorial.csproj **

I added a .gitignore file to both project directories.

**$ cd dotnet-factorial
$ dotnet new gitignore
$ cd ../unittests
$ dotnet new gitignore
$ cd ..**

![](assets/images/nuget/screen-shot-2021-03-01-at-5.22.23-pm-1836x1105.webp)
*new solution, new classlib project and new mstest project*


## Rename UnitTest1, copy and rename Class1

I renamed the generated UnitTest1 class to "UnitTests".

I copied Class1 and renamed it to "recursivefunctions.cs". I renamed the generated Class1 class to "iterativefunctions".

I updated the file contents.


## dotnet test

I used `dotnet test` to run the unit tests locally.

**$ dotnet test**

![](assets/images/nuget/screen-shot-2021-03-01-at-5.51.08-pm-1836x1108.webp)
*dotnet test*


## Commit to main

I committed updates to the repository.

![](assets/images/nuget/screen-shot-2021-03-01-at-5.53.33-pm-1836x1251.webp)
*Commit to main branch*

![](assets/images/nuget/screen-shot-2021-02-28-at-2.26.08-pm-1072x276.webp)
*Push origin*


## GitHub actions

I added a GitHub Action to run tests automatically.

![](assets/images/nuget/screen-shot-2021-03-01-at-5.56.28-pm-1140x764.webp)
*Add the ".NET By GitHub Actions" workflow*

![](assets/images/nuget/screen-shot-2021-03-01-at-5.57.11-pm-1836x871.webp)
*GitHub action running*

![](assets/images/nuget/screen-shot-2021-03-01-at-5.58.00-pm-1708x360.webp)
*GitHub action finished*

![](assets/images/nuget/screen-shot-2021-03-01-at-5.58.27-pm-1836x956.webp)
*GitHub action details*


## PackageLicenseExpression, PackageId and Version

I added PackageLicenseExpression, PackageId and Version tags to the .csproj file.

![](assets/images/nuget/screen-shot-2021-03-01-at-6.10.42-pm-1836x709.webp)
*dotnet-factorial.csproj*


## dotnet pack

I used `dotnet pack` to create the .nupkg file.

**$ dotnet pack**

![](assets/images/nuget/screen-shot-2021-03-01-at-6.13.36-pm-1836x703.webp)
*dotnet pack*


## Listing the NuGet package

I uploaded the .nupkg file to nuget.org.

![](assets/images/nuget/screen-shot-2021-03-01-at-6.20.15-pm-1836x971.webp)
*+ Add new*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.20.27-pm-1836x973.webp)
*Browse...*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.21.03-pm-1836x1055.webp)
*Choose for Upload*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.21.19-pm-1836x1055.webp)
*Verify*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.22.19-pm-1836x1049.webp)
*Submit*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.22.51-pm-1836x944.webp)
*Successful upload. Status Validating*

![](assets/images/nuget/screen-shot-2021-03-01-at-6.31.45-pm-1836x962.webp)
*Status Listed*


## Consuming the NuGet Package

**$ dotnet new console
$ dotnet new gitignore
$ dotnet add package HaddleyOffice365.dotnet-factorial --version 1.0.0**

![](assets/images/nuget/screen-shot-2021-03-01-at-6.50.49-pm-1836x1229.webp)
*dotnet add package HaddleyOffice365.dotnet-factorial --version 1.0.0*


## dotnet run

**$ dotnet run**

![](assets/images/nuget/screen-shot-2021-03-01-at-6.54.50-pm-1836x1229.webp)
*dotnet run*


## UnitTests.cs

```csharp
using Microsoft.VisualStudio.TestTools.UnitTesting;
using dotnet_factorial.recursive;
using dotnet_factorial.iterative;

namespace dotnet_factorial.unittests
{
    [TestClass]
    public class UnitTests
    {
        [TestMethod]
        public void TestMethod()
        {
            Assert.AreEqual(362880, recursivefunctions.factorial(9));
            Assert.AreEqual(362880, recursivefunctions.factorial_tr(9));
            Assert.AreEqual(362880, iterativefunctions.factorial_it(9));

            Assert.AreEqual(7.257415615307994e+306, recursivefunctions.factorial(170));
            Assert.AreEqual(7.257415615308004e+306, recursivefunctions.factorial_tr(170));
            Assert.AreEqual(7.257415615308004e+306, iterativefunctions.factorial_it(170));
        }
    }
}
```

## iterativefunctions.cs

```csharp
using System;

namespace dotnet_factorial.iterative
{
    public class iterativefunctions
    {
        public static double factorial_it(int n)
        {
            double acc = 1;

            for (int i = n; i > 1; i--)
            {
                acc = acc * i;
            }

            return acc;
        }
    }
}
```

## recursivefunctions.cs

```csharp
using System;

namespace dotnet_factorial.recursive
{
    public class recursivefunctions
    {

        public static double factorial(int n)
        {
            if (n < 2) return 1;
            return n * factorial(n - 1);
        }

        private static double fac_tr_aux(int n, double acc)
        {
            if (n < 2)
                return acc;
            return fac_tr_aux(n - 1, n * acc);
        }

        public static double factorial_tr(int n)
        {
            return fac_tr_aux(n, 1);
        }

    }
}
```

## dotnet.yml

```yaml
name: .NET

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:

    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v2
    - name: Setup .NET
      uses: actions/setup-dotnet@v1
      with:
        dotnet-version: 5.0.x
    - name: Restore dependencies
      run: dotnet restore
    - name: Build
      run: dotnet build --no-restore
    - name: Test
      run: dotnet test --no-build --verbosity normal
```

## dotnet-factorial.csproj updates

```xml
<PackageLicenseExpression>MIT</PackageLicenseExpression>
    <PackageId>HaddleyOffice365.dotnet-factorial</PackageId>
    <Version>1.0.0</Version>
    
    <Title>DotNet Factorial Functions</Title>
    <Authors>Neil Haddley</Authors>
    <PackageProjectUrl>
    https://github.com/haddleyoffice365/dotnet-factorial
    </PackageProjectUrl>
    <Description>Recursive and Iterative functions in C#.</Description>
```

## Program.cs

```csharp
using System;
using dotnet_factorial.iterative;
using dotnet_factorial.recursive;

namespace dotnet_factorial_console
{
    class Program
    {
        static void Main(string[] args)
        {
            Console.WriteLine("factorial of 9 is {0}",iterativefunctions.factorial_it(9));
            Console.WriteLine("factorial of 9 is {0}",recursivefunctions.factorial(9));
            Console.WriteLine("factorial of 9 is {0}",recursivefunctions.factorial_tr(9));
        }
    }
}
```