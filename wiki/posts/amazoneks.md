---
type: post
slug: amazoneks
title: "Amazon Elastic Kubernetes Service"
date: "2021-08-12"
builds_on: ["docker", "kubernetes"]
topics: ["amazon-eks", "kubernetes-deployment", "aws-management", "container-orchestration"]
tools: ["Amazon EKS", "Kubernetes", "Docker Desktop", "aws command line tool", "eksctl", "kubectl"]
status: current
checked: "2026-12-26"
source_hash: "bc1fa46fe2da"
generated_by: gemma4:12b
---

**Summary.** I demonstrate how to deploy and manage containerized applications using Amazon Elastic Kubernetes Service (Amazon EKS). I show that applications managed by Amazon EKS remain compatible with other Kubernetes environments because the service is based on open-source tools.

## What I did
- I used Amazon EKS to manage and scale containerized applications.
- I used the aws command line tool and eksctl to manage the infrastructure.
- I deployed containers using the kubectl command.
- I removed the cluster and deleted my AWS access keys for security.

## Claims
- Amazon EKS allows for the management and scaling of containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS."
- Applications on Amazon EKS are compatible with other Kubernetes environments.
  > "Since Amazon EKS is based on the open-source tool Kubernetes, applications managed by Amazon EKS are compatible with applications managed by other Kubernetes environments."
- I used the eksctl tool to create a cluster with a specific node type.
  > "*I used eksctl to create a cluster (node type t2.nano)*"
- I used the kubectl command to deploy containers.
  > "*I used kubectl apply to deploy containers*"
- I deleted my access keys to ensure security.
  > "*I confirmed the access key name and clicked Delete*"

## Outcome
I successfully deployed and managed a containerized application on Amazon EKS. I also demonstrated the process of creating and deleting clusters using eksctl.

## Caveats
The post does not show the specific configuration details of the blog-service.
