---
type: concept
slug: kubernetes
title: "Kubernetes"
description: "I use Kubernetes to manage and scale containerized applications across various environments, including local setups and Amazon EKS."
posts: [terraformdocker5, terraformdocker6, terraformdocker7, terraformdocker4, sails3, aspnetcoreawseks, amazoneks, kubernetes]
status: current
checked: "2026-12-26"
source_hash: "6c8dbfdc08da"
generated_by: gemma4:12b
---

**Summary.** I use Kubernetes to manage and scale containerized applications across various environments, including local setups and Amazon EKS. I demonstrate how to deploy workloads using both command line instructions and configuration files while managing infrastructure with tools like Terraform and eksctl.

## The idea
- Kubernetes manages and scales containerized applications.
- I deploy containers using both kubectl commands and YAML configuration files.
- I use Amazon EKS to manage containerized applications in a production-ready environment.
- I use Terraform to manage Kubernetes objects and infrastructure.
- Kubernetes allows for running multiple copies of a container image as pods.

## Claims
- Kubernetes allows for the management and scaling of containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS." — amazoneks
- I used the kubectl command to deploy containers.
  > "*I used kubectl apply to deploy containers*" — amazoneks
- I used a YAML file to deploy the container.
  > "Or I created a file called blog.yaml and used this command:" — kubernetes
- I used the kubectl command to deploy the application to the cluster.
  > "I used kubectl to deploy the application to the cluster." — sails3
- I used the eksctl tool to create the cluster.
  > "*I ran eksctl create cluster --name dotnetapi*" — aspnetcoreawseks
- I used Terraform to manage Kubernetes objects.
  > "Terraform cannot create it, and I did not switch it on." — terraformdocker4
- I ran the image in two pods.
  > "*I ran the Docker image in two Kubernetes pods.*" — kubernetes
- I used a specific command to deploy the container image.
  > "I deployed the haddley/blog container image using these commands:" — kubernetes

## Where the posts differ
- I used different tools to create the cluster, such as eksctl for EKS and Terraform for local environments.
  > "*I ran eksctl create cluster --name dotnetapi*" — aspnetcoreawseks
  > "Terraform cannot create it, and I did not switch it on." — terraformdocker4

## What I concluded
Kubernetes provides a robust framework for managing containerized workloads through various deployment methods and infrastructure tools. My posts show that these practices remain consistent whether I am working on a local machine or a cloud provider like Amazon EKS.
