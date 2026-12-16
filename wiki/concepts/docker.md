---
type: concept
slug: docker
title: "Docker"
description: "I use Docker to containerize and deploy a wide variety of applications, ranging from machine learning models and AI agents to web services and infrastructure components."
posts: [grokgoogleads3, terraformdocker, terraformdocker2, terraformdocker3, terraformdocker4, sklearn19, agenticaiforprofessionals3, agenticaiforprofessionals2, promptflow2, amazonecs]
status: current
checked: "2026-12-16"
source_hash: "0c6d05758324"
generated_by: gemma4:12b
---

**Summary.** I use Docker to containerize and deploy a wide variety of applications, ranging from machine learning models and AI agents to web services and infrastructure components. I also use Docker as a primary vehicle for testing infrastructure-as-code with Terraform and managing complex deployments on cloud platforms like AWS.

## The idea
- Docker provides a consistent environment for running local applications and AI services.
- Docker Compose simplifies the management of multi-container stacks, such as those involving databases and web servers.
- Docker allows for the creation of multi-architecture images for distribution on platforms like Docker Hub.
- Docker serves as a practical environment for testing Terraform configurations and Kubernetes behaviors.
- Docker enables the deployment of production-ready models and tools across various environments.

## Claims
- The entire stack runs locally using Docker Compose and a FastAPI backend.
  > "Every beat above ran against the full stack live on a Docker Compose setup on the M4 MacBook Air from Part 2 — Postgres/pgvector, the FastAPI backend, and the React frontend, all local, no cloud dependency for any of it:" — agenticaiforprofessionals3
- I demonstrate how to serve models using Docker.
  > "**The lesson:** a saved model is a folder that describes its own inputs and outputs, so a server can use it without any of my code." — sklearn19
- I demonstrate how to run a Prompt Flow application inside a Docker container.
  > "I used Prompt flow for Visual Studio Code to create and run a flow in a Docker container" — promptflow2
- I used a specific command to build and push a multi-architecture image to Docker Hub.
  > "*I used docker to build an image and to upload the image to dockerhubdocker buildx build --platform linux/amd64,linux/arm64 --rm -t haddley/flow:latest --push .*" — promptflow2
- I write one small Terraform file that pulls the public nginx image and runs it in Docker Desktop.
  > "I write down the things I want, and Terraform makes the real world match." — terraformdocker
- A recreated database container kept all its data because the data lives in the volume.
  > "The new database container came up with all of the visit counts intact, because the data lives in the volume" — terraformdocker3
- I packaged it with Docker Compose.
  > "It is the default (DRAFT_STORE=sqlite), and DRAFT_STORE=memory turns it off." — grokgoogleads3
- The container no longer runs as root.
  > "The container ran as root. It now runs as an unprivileged user, app (uid 10001)." — grokgoogleads3

## What I concluded
Docker is a versatile tool for ensuring consistency across development, testing, and production environments. It simplifies the deployment of complex systems by isolating dependencies and managing multi-container interactions.
