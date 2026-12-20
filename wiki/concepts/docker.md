---
type: concept
slug: docker
title: "Docker"
description: "I use Docker to package applications, manage local development environments, and deploy services across various platforms."
posts: [grokgoogleads3, terraformdocker, terraformdocker2, terraformdocker3, terraformdocker4, sklearn19, agenticaiforprofessionals3, agenticaiforprofessionals2, promptflow2, amazonecs]
status: current
checked: "2026-12-20"
source_hash: "d30e24c5637d"
generated_by: gemma4:12b
---

**Summary.** I use Docker to package applications, manage local development environments, and deploy services across various platforms. My posts demonstrate how Docker integrates with tools like Terraform and Kubernetes to manage infrastructure and ensure consistent environments.

## The idea
- Docker provides a consistent environment for running applications like web servers and machine learning models.
- I use Docker Compose to manage multi-container applications and local development stacks.
- Docker allows for the creation of multi-architecture images for distribution on platforms like Docker Hub.
- Docker containers can persist data through volumes even when the container is replaced.
- Docker serves as a foundation for deploying services to cloud environments like Amazon ECS and EKS.

## Claims
- I packaged a system with Docker Compose.
  > "It is the default (DRAFT_STORE=sqlite), and DRAFT_STORE=memory turns it off." — grokgoogleads3
- The entire stack runs locally using Docker Compose and a FastAPI backend.
  > "Every beat above ran against the full stack live on a Docker Compose setup on the M4 MacBook Air from Part 2 — Postgres/pgvector, the FastAPI backend, and the React frontend, all local, no cloud dependency for any of it:" — agenticaiforprofessionals3
- I used the Prompt flow extension to run the flow in a Docker container.
  > "I used Prompt flow for Visual Studio Code to create and run a flow in a Docker container" — promptflow2
- I used a specific command to build and push a multi-architecture image to Docker Hub.
  > "*I used docker to build an image and to upload the image to dockerhubdocker buildx build --platform linux/amd64,linux/arm64 --rm -t haddley/flow:latest --push .*" — promptflow2
- A recreated database container kept all its data because the data lives in the volume.
  > "The new database container came up with all of the visit counts intact, because the data lives in the volume" — terraformdocker3
- I demonstrate how to serve models using Docker.
  > "**The lesson:** a saved model is a folder that describes its own inputs and outputs, so a server can use it without any of my code." — sklearn19
- I used the aws command line tool to manage the cloud.
  > "I used the aws command line tool to manage the Amazon Web Services cloud." — amazonecs
- I used eksctl to create the cluster.
  > "I used eksctl, a simple CLI tool for creating clusters on EKS — Amazon's managed Kubernetes service for EC2." — amazonecs

## What I concluded
Docker is a versatile tool for ensuring consistency from local development to production deployment. It enables seamless integration with infrastructure-as-code tools and cloud management services.
