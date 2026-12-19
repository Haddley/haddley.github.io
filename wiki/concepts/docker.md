---
type: concept
slug: docker
title: "Docker"
description: "I use Docker to package applications, manage local development environments, and deploy services across various platforms."
posts: [grokgoogleads3, terraformdocker, terraformdocker2, terraformdocker3, terraformdocker4, sklearn19, agenticaiforprofessionals3, agenticaiforprofessionals2, promptflow2, amazonecs]
status: current
checked: "2026-12-19"
source_hash: "8287b0776e09"
generated_by: gemma4:12b
---

**Summary.** I use Docker to package applications, manage local development environments, and deploy services across various platforms. I demonstrate how Docker provides a consistent environment for everything from machine learning models to complex legal research tools.

## The idea
- Docker provides a consistent environment for local development and production.
- Docker Compose simplifies managing multi-container applications.
- Docker allows for the creation of multi-architecture images for distribution.
- Docker serves as a reliable way to package and serve machine learning models.
- Docker integrates with tools like Terraform to manage infrastructure and container lifecycles.

## Claims
- The entire stack runs locally using Docker Compose and a FastAPI backend.
  > "Every beat above ran against the full stack live on a Docker Compose setup on the M4 MacBook Air from Part 2 — Postgres/pgvector, the FastAPI backend, and the React frontend, all local, no cloud dependency for any of it:" — agenticaiforprofessionals3
- I demonstrate how to serve models using Docker.
  > "**The lesson:** a saved model is a folder that describes its own inputs and outputs, so a server can use it without any of my code." — sklearn19
- I demonstrate how to run a Prompt Flow application inside a Docker container.
  > "I used Prompt flow for Visual Studio Code to create and run a flow in a Docker container" — promptflow2
- I packaged the system with Docker Compose.
  > "It is the default (DRAFT_STORE=sqlite), and DRAFT_STORE=memory turns it off." — grokgoogleads3
- I used a specific command to build and push a multi-architecture image to Docker Hub.
  > "*I used docker to build an image and to upload the image to dockerhubdocker buildx build --platform linux/amd64,linux/arm64 --rm -t haddley/flow:latest --push .*" — promptflow2
- I use Docker Desktop to run containers and test Terraform behavior.
  > "I write down the things I want, and Terraform makes the real world match." — terraformdocker
- A recreated database container kept all its data because the data lives in the volume.
  > "The new database container came up with all of the visit counts intact, because the data lives in the volume" — terraformdocker3
- The container no longer runs as root.
  > "The container ran as root. It now runs as an unprivileged user, app (uid 10001)." — grokgoogleads3

## Where the posts differ
- I use Docker Desktop for local testing but move to a kind cluster when managing Kubernetes objects.
  > "I write down the things I want, and Terraform makes the real world match." — terraformdocker
  > "Terraform cannot create it, and I did not switch it on." — terraformdocker4

## What I concluded
Docker is a versatile tool for ensuring consistency across different stages of the software lifecycle. It enables me to package complex systems, manage local infrastructure, and deploy scalable applications reliably.
