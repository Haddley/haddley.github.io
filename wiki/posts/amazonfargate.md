---
type: post
slug: amazonfargate
title: "Amazon Fargate"
date: "2021-09-20"
builds_on: ["docker", "kubernetes"]
topics: ["serverless-computing", "container-orchestration", "aws-management", "kubernetes-deployment"]
tools: ["Amazon Fargate", "Amazon ECS", "Amazon EKS", "kubectl", "aws-cli", "eksctl"]
status: current
checked: "2026-12-26"
source_hash: "4b5c9359008c"
generated_by: gemma4:12b
---

**Summary.** I explore the use of Amazon Fargate as a serverless pay-as-you-go compute engine for running containers. I demonstrate how to manage and scale containerized applications using both Amazon ECS and Amazon EKS.

## What I did
- I used AWS Fargate to run containers on Amazon ECS and Amazon EKS.
- I used the aws command line tool and eksctl to manage and create clusters.
- I deployed containers using the kubectl client.
- I deleted my access keys to ensure security.

## Claims
- I used Fargate as a serverless pay-as-you-go compute engine.
  > "I used AWS Fargate, a serverless pay-as-you-go compute engine, to run containers on Amazon Elastic Container Service (ECS) and Amazon Elastic Kubernetes Service (EKS)."
- I used the aws command line tool to manage the cloud.
  > "I used the aws command line tool to manage the Amazon Web Services cloud."
- I used eksctl to create a cluster.
  > "*I used eksctl to create a cluster (node type t2.nano)*"
- I deleted my access keys to protect my account.
  > "Publishing AWS access keys is not a great idea, so I deleted mine."

## Outcome
I demonstrated how to deploy and manage containerized applications using Fargate and EKS. I also showed how to manage these resources using command line tools.

## Caveats
The post does not show the specific configuration details of the Docker Desktop example.
