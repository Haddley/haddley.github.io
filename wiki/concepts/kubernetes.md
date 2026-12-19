---
type: concept
slug: kubernetes
title: "Kubernetes"
description: "I explore how to manage and scale containerized applications using Kubernetes across various environments, from local machines to Amazon EKS."
posts: [terraformdocker5, terraformdocker6, terraformdocker7, terraformdocker4, sails3, aspnetcoreawseks, amazoneks, kubernetes]
status: current
checked: "2026-12-19"
source_hash: "dee0dd6d069e"
generated_by: gemma4:12b
---

**Summary.** I explore how to manage and scale containerized applications using Kubernetes across various environments, from local machines to Amazon EKS. I demonstrate the use of tools like kubectl and eksctl to deploy workloads using both command line instructions and configuration files.

## The idea
- Kubernetes manages containerized workloads and allows for scaling and rolling updates.
- I use kubectl to deploy images and manage containers on both local machines and in the cloud.
- I use namespaces to separate objects within a single Kubernetes cluster.
- I use configuration files and YAML to define the deployment of container images.
- I use Amazon EKS to manage and scale containerized applications in the cloud.

## Claims
- Kubernetes manages containerized workloads.
  > "Docker Desktop includes Kubernetes." — kubernetes
- I use the kubectl client to deploy containers.
  > "*I used kubectl apply to deploy containers*" — amazoneks
- I used kubectl to deploy the application to the cluster.
  > "I used kubectl to deploy the application to the cluster." — sails3
- I used a YAML file to deploy the container.
  > "Or I created a file called blog.yaml and used this command:" — kubernetes
- Namespaces separate objects, not the cluster.
  > "One cluster for all three. Namespaces separate the objects, and they do not separate the cluster." — terraformdocker5
- I used Amazon EKS to manage and scale containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS." — aspnetcoreawseks
- I used the eksctl tool to create the cluster.
  > "I used eksctl, a simple CLI tool for creating clusters on Amazon EKS." — amazoneks
- I used the eksctl tool to create the cluster.
  > "I used eksctl to create the Amazon EKS cluster." — sails3

## Where the posts differ
- I demonstrate deploying containers using both command line instructions and configuration files.
  > "I deployed the haddley/blog container image using these commands:" — kubernetes
  > "Or I created a file called blog.yaml and used this command:" — kubernetes

## What I concluded
Kubernetes provides a robust framework for managing and scaling containerized applications across diverse environments. I show that consistent tools like kubectl and infrastructure like Amazon EKS enable seamless transitions from local development to production.
