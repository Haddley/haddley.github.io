---
type: concept
slug: kubernetes
title: "Kubernetes"
description: "I explore how to manage and scale containerized applications using Kubernetes across various environments, from local machines to Amazon EKS."
posts: [terraformdocker5, terraformdocker6, terraformdocker7, terraformdocker4, sails3, aspnetcoreawseks, amazoneks, kubernetes]
status: current
checked: "2026-11-30"
source_hash: "735238b52bf5"
generated_by: gemma4:12b
---

**Summary.** I explore how to manage and scale containerized applications using Kubernetes across various environments, from local machines to Amazon EKS. I demonstrate the use of tools like kubectl and eksctl to deploy workloads using both command line instructions and configuration files.

## The idea
- Kubernetes manages containerized workloads and allows for scaling and rolling updates.
- I use kubectl to deploy images and manage containers on both local machines and in the cloud.
- I use namespaces to separate objects within a single Kubernetes cluster.
- I use configuration files and YAML to define and deploy container images.
- I use Amazon EKS to manage and scale containerized applications in the cloud.

## Claims
- Docker Desktop includes Kubernetes, so a local cluster needs no extra install.
  > "Docker Desktop includes Kubernetes." — kubernetes
- I use a YAML file to deploy the container.
  > "Or I created a file called blog.yaml and used this command:" — kubernetes
- I use the kubectl client to deploy containers.
  > "*I used kubectl apply to deploy containers*" — amazoneks
- I use the eksctl tool to create the cluster.
  > "*I ran eksctl create cluster --name dotnetapi*" — aspnetcoreawseks
- I use namespaces to separate objects, not the cluster.
  > "One cluster for all three. Namespaces separate the objects, and they do not separate the cluster." — terraformdocker5
- I use Amazon EKS to manage and scale containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS." — aspnetcoreawseks
- I use kubectl to deploy the application to the cluster.
  > "I used kubectl to deploy the application to the cluster." — sails3
- Scaling was one change in place.
  > "One change in place, nothing destroyed." — terraformdocker4

## Where the posts differ
- I show how to deploy containers using both command line instructions and configuration files.
  > "I deployed the haddley/blog container image using these commands:" — kubernetes
  > "Or I created a file called blog.yaml and used this command:" — kubernetes

## What I concluded
Kubernetes provides a robust framework for managing, scaling, and organizing containerized applications across diverse environments. I demonstrate that tools like kubectl and eksctl facilitate these operations whether the infrastructure is local or hosted on Amazon EKS.
