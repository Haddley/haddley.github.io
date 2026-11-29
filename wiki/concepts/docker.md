---
type: concept
slug: docker
title: "Docker"
description: "I use Docker to containerize diverse applications ranging from SQL databases and C# web sites to machine learning models and AI agents."
posts: [terraformdocker, terraformdocker2, terraformdocker3, terraformdocker4, sklearn19, agenticaiforprofessionals3, agenticaiforprofessionals2, promptflow2, amazonecs, mssqlserver]
status: current
checked: "2026-11-29"
source_hash: "84b58e29fb87"
generated_by: gemma4:12b
---

**Summary.** I use Docker to containerize diverse applications ranging from SQL databases and C# web sites to machine learning models and AI agents. These posts demonstrate how Docker provides a consistent environment for local development, multi-architecture distribution, and cloud deployment.

## The idea
- Docker provides a consistent environment for running databases like SQL Server.
- Docker containers allow for the deployment of machine learning models and AI systems.
- I use Docker Compose to run local stacks including FastAPI backends.
- Docker images can be built for multiple architectures and pushed to Docker Hub.
- Terraform manages Docker resources like containers and volumes to automate infrastructure.

## Claims
- I used a specific Docker image for the SQL Server instance.
  > "I downloaded and ran the amd64 Docker image from https://hub.docker.com/_/microsoft-mssql-server" — mssqlserver
- The entire stack runs locally using Docker Compose and a FastAPI backend.
  > "Every beat above ran against the full stack live on a Docker Compose setup on the M4 MacBook Air from Part 2 — Postgres/pgvector, the FastAPI backend, and the React frontend, all local, no cloud dependency for any of it:" — agenticaiforprofessionals3
- I used the Prompt flow extension to run the flow in a Docker container.
  > "I used Prompt flow for Visual Studio Code to create and run a flow in a Docker container" — promptflow2
- I used a specific command to build and push a multi-architecture image to Docker Hub.
  > "*I used docker to build an image and to upload the image to dockerhubdocker buildx build --platform linux/amd64,linux/arm64 --rm -t haddley/flow:latest --push .*" — promptflow2
- I demonstrate how to serve models using Docker.
  > "**The lesson:** a saved model is a folder that describes its own inputs and outputs, so a server can use it without any of my code." — sklearn19
- A recreated database container kept all its data because the data lives in the volume.
  > "The new database container came up with all of the visit counts intact, because the data lives in the volume" — terraformdocker3
- Terraform makes the real world match what I describe in a file.
  > "I write down the things I want, and Terraform makes the real world match." — terraformdocker
- A change to the C# code makes Terraform rebuild the image and replace the container.
  > "The fingerprint of my files changed, so Terraform rebuilt the image." — terraformdocker2

## Where the posts differ
- The posts show a transition from using Docker for simple local database instances to complex multi-architecture deployments and orchestrated environments.
  > "I downloaded and ran the amd64 Docker image from https://hub.docker.com/_/microsoft-mssql-server" — mssqlserver
  > "*I used docker to build an image and to upload the image to dockerhubdocker buildx build --platform linux/amd64,linux/arm64 --rm -t haddley/flow:latest --push .*" — promptflow2

## What I concluded
Docker serves as a foundational technology for creating portable, reproducible environments for any application type. It enables seamless transitions from local development to production-ready cloud infrastructure.
