---
type: concept
slug: kubernetes
title: "Kubernetes"
description: "I use Kubernetes to manage and scale containerized applications across local environments and cloud platforms like Amazon EKS."
posts: [terraformdocker5, terraformdocker6, terraformdocker7, terraformdocker4, sails3, aspnetcoreawseks, amazoneks, kubernetes]
status: current
checked: "2026-12-20"
source_hash: "eb9aa0bab7db"
generated_by: gemma4:12b
---

**Summary.** I use Kubernetes to manage and scale containerized applications across local environments and cloud platforms like Amazon EKS. I demonstrate how to deploy workloads using both command line instructions and configuration files while managing infrastructure with Terraform.

## The idea
- Kubernetes manages containerized workloads and allows for scaling and rolling updates.
- I use kubectl to deploy images and manage containers on both local machines and in the cloud.
- I use namespaces to separate objects within a single Kubernetes cluster.
- I use Terraform to manage Kubernetes resources and infrastructure.
- I use Docker images to package applications for deployment on Kubernetes.

## Claims
- I used the kubectl client to deploy containers.
  > "*I used kubectl apply to deploy containers*" — amazoneks
- I used a YAML file to deploy the container.
  > "Or I created a file called blog.yaml and used this command:" — kubernetes
- I used Amazon EKS to manage and scale containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS." — aspnetcoreawseks
- I used the eksctl tool to create the cluster.
  > "*I ran eksctl create cluster --name dotnetapi*" — aspnetcoreawseks
- Namespaces separate objects, not the cluster.
  > "One cluster for all three. Namespaces separate the objects, and they do not separate the cluster." — terraformdocker5
- I used the kubectl command to deploy the application to the cluster.
  > "I used kubectl to deploy the application to the cluster." — sails3

## Where the posts differ
- I used different tools to create the cluster depending on the specific project requirements.
  > "*I ran eksctl create cluster --name dotnetapi*" — aspnetcoreawseks
  > "I used eksctl, a simple CLI tool for creating clusters on Amazon EKS." — amazoneks

## What I concluded
Kubernetes provides a robust way to manage and scale containerized applications across various environments. I use a combination of kubectl, Terraform, and managed services like Amazon EKS to implement these deployments.
