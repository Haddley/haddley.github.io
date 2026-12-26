---
type: post
slug: amazonecs
title: "Amazon Elastic Container Service"
date: "2021-09-20"
builds_on: ["docker", "kubernetes"]
topics: ["amazon-ecs", "amazon-eks", "container-orchestration", "aws-cli"]
tools: ["Amazon EKS", "Amazon ECS", "Amazon Fargate", "aws-cli", "eksctl", "kubectl"]
status: current
checked: "2026-12-26"
source_hash: "5ffbfb1f1ed4"
generated_by: gemma4:12b
---

**Summary.** I explore the differences between Amazon EKS, Amazon ECS, and Amazon Fargate for managing containerized applications. I demonstrate how to deploy and manage clusters using the eksctl tool and the AWS command line.

## What I did
- I used Amazon EKS to manage and scale containerized applications.
- I configured my credentials using the aws command line tool.
- I used eksctl to create and delete an EKS cluster.
- I deployed containers using the kubectl command.

## Claims
- I used Amazon EKS to manage and scale containerized applications.
  > "I used Amazon Elastic Kubernetes Service (Amazon EKS) to deploy, manage, and scale containerized applications using Kubernetes on AWS."
- I used the aws command line tool to manage the cloud.
  > "I used the aws command line tool to manage the Amazon Web Services cloud."
- I used eksctl to create a cluster.
  > "*I used eksctl to create a cluster (node type t2.nano)*"
- I used kubectl apply to deploy containers.
  > "*I used kubectl apply to deploy containers*"
- I deleted my access keys to maintain security.
  > "Publishing AWS access keys is not a great idea, so I deleted mine."

## Outcome
I demonstrated how to create, manage, and delete an Amazon EKS cluster using eksctl and the AWS command line.

## Caveats
The post does not provide a detailed comparison of the performance differences between ECS and EKS.
