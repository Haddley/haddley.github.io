---
type: concept
slug: spring-boot
title: "Spring Boot"
description: "I explore the versatility of Spring Boot by building everything from REST APIs and GraphQL endpoints to secure web applications."
posts: [spring-boot-7, spring-boot-6, spring-boot-5, spring-boot-4, spring-boot-3, spring-boot-2, spring-boot]
status: current
checked: "2026-12-19"
source_hash: "801ca52b18b5"
generated_by: gemma4:12b
---

**Summary.** I explore the versatility of Spring Boot by building everything from REST APIs and GraphQL endpoints to secure web applications. I also demonstrate how to deploy these applications to cloud platforms like Azure using various infrastructure options.

## The idea
- Building REST APIs and GraphQL interfaces
- Implementing security with OAuth2 and Spring Security
- Managing data with Spring Data JPA and H2 databases
- Creating web pages with Spring MVC and Thymeleaf
- Automating deployment using GitHub Actions and Azure

## Claims
- The @RestController annotation ensures that methods return data instead of web pages.
  > "A: It marks the class as a controller whose methods return data, not web pages." — spring-boot
- Spring Data JPA reduces the amount of boilerplate code needed for data access.
  > "I created a Spring Boot application using Spring Data JPA, which provides high-level, repository-style interfaces for data access and reduces boilerplate code." — spring-boot-3
- The application never sees the user's GitHub password when using OAuth2.
  > "The application sends the browser to GitHub, the user signs in there, and GitHub sends the browser back with proof, so my application never sees the GitHub password." — spring-boot-6
- The schema acts as the contract between the client and the server in a GraphQL API.
  > "A: The contract between the client and the server." — spring-boot-5
- Thymeleaf fills HTML placeholders with model data before the browser renders the page.
  > "I write an HTML page with placeholders, and Thymeleaf fills them in with the model data before the browser sees the page." — spring-boot-4
- Azure Spring Apps is a managed service that handles the underlying Kubernetes infrastructure.
  > "**It is fully managed, and it runs on Kubernetes.** Each service instance has two dedicated Kubernetes clusters that Azure Spring Apps manages and hides from me." — spring-boot-7
- The H2 database stores data in memory so that changes are lost when the application stops.
  > "Everything in it disappears when the application stops, and the data loader puts the two items back on the next start." — spring-boot-3
- A push to GitHub updates the live site without a manual upload.
  > "A push to GitHub was enough to update the live website, with no manual upload." — spring-boot-2

## Where the posts differ
- Earlier posts use an in-memory H2 database for storage, while later posts discuss moving to managed cloud infrastructure.
  > "Everything in it disappears when the application stops, and the data loader puts the two items back on the next start." — spring-boot-3
  > "**It is fully managed, and it runs on Kubernetes.** Each service instance has two dedicated Kubernetes clusters that Azure Spring Apps manages and hides from me." — spring-boot-7

## What I concluded
Spring Boot provides a comprehensive framework for building robust, secure, and scalable web applications. It integrates seamlessly with various data layers, frontend technologies, and cloud deployment pipelines.
