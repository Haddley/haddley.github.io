---
title: "Terraform on Your Laptop"
part: 4
description: "Terraform and Kubernetes together: Terraform created a Kubernetes cluster and the objects in it, then I deleted pods, deleted a Deployment, scaled, rolled out new code and broke a copy to see who fixed what."
date: "2026-11-29"
categories: ["DevOps"]
tags: "terraform, kubernetes, kind, docker, infrastructure-as-code"
slug: "terraformdocker4"
image: "/assets/images/terraformdocker4/poster.svg"
hidden: false
---

# Terraform and Kubernetes Together: One Declares, the Other Keeps It Running

People often ask what the difference is between Terraform and Kubernetes. The usual answer is that you can use both, and that answer is easy to say and hard to picture. So in this post I use both on the same web site and database from [Part 3](/posts/terraformdocker3/), and I watch which tool fixes what.

Terraform creates a Kubernetes cluster and the objects inside it. Then I delete a pod, delete a whole Deployment, scale the site, roll out new code and break one copy on purpose. After each step I look at what Kubernetes did, what Terraform did, and what the web site looked like to a visitor.

I ran everything on Docker Desktop on my Mac with Terraform 1.17.2. I already have a [Kubernetes post](/posts/kubernetes/) from 2021 that uses `kubectl` and a YAML file by hand, and three posts on [Amazon EKS](/posts/amazoneks/). This post is about how Kubernetes sits next to Terraform, not how to learn Kubernetes.

## The difference in one table

| | Terraform | Kubernetes |
|---|---|---|
| What it is | A tool that makes real infrastructure match a file | A system that runs containers and keeps them running |
| When it acts | When I run `plan` and `apply` | All the time, in a loop |
| What it manages | Clusters, databases, networks, volumes, and also Kubernetes objects | Pods, Deployments, Services |
| If something is deleted by hand | Notices at the next `plan`, and puts it back at the next `apply` | Pods: puts them back at once. Other objects: does not know they were meant to exist |
| Keeps | A state file of what it created | The desired state in the cluster |

![](assets/images/terraformdocker4/terraform-and-kubernetes.svg)
*Terraform declares the objects when I run it. Kubernetes watches the pods all the time. The animation shows what each one does when I delete things*

:::fireside-chat Terraform and Kubernetes meet at the Deployment
**Terraform:** I create the cluster and I describe the Deployment: three copies of this image, with these settings. Then I stop. I only look again when someone runs me.

**Kubernetes:** I do not stop. If a pod dies I start another before you notice.

**Terraform:** And if someone deletes the Deployment itself?

**Kubernetes:** Then there is nothing left for me to keep running. I do not know it was meant to exist.

**Terraform:** I do. The next plan says `1 to add`, and the next apply puts it back.

**Kubernetes:** So you restore what exists, and I keep it alive.
:::

## A cluster that Terraform can create

Docker Desktop has its own Kubernetes, but it is a setting in the app. Terraform cannot create it, and I did not switch it on. Instead I let Terraform create a small cluster with **kind**, which stands for "Kubernetes in Docker". The whole cluster runs inside one Docker container, which kind calls a node. That is the same split as in the cloud: Terraform creates the cluster, as it would an AKS or EKS cluster, and then it creates the Kubernetes objects.

You can download the files: [main.tf](/assets/images/terraformdocker4/main.tf), [init.sql](/assets/images/terraformdocker4/init.sql), [Program.cs](/assets/images/terraformdocker4/Program.cs), [site.csproj](/assets/images/terraformdocker4/site.csproj), [Dockerfile](/assets/images/terraformdocker4/Dockerfile) and [terraform.tfvars](/assets/images/terraformdocker4/terraform.tfvars). I started from an empty state, because in this post pods replace the web containers from Part 3.

What stays the same: the C# site, the visit counter and the T-SQL stored procedures. What changes:

- **The web site moves into the cluster** as a Deployment of identical pods, with a Service in front of them.
- **The database stays in Docker, outside the cluster.** SQL Server's image is built for Intel processors and the Kubernetes node on my Mac is Arm, so the cluster could not pull it. Keeping the database outside the cluster is also a common real layout. The database container joins the Docker network that kind creates, so the pods reach it by its name.
- **Two new endpoints in the C# app.** `/healthz` answers `ok`, and `/break` makes that one copy unhealthy so that its pages and `/healthz` return HTTP 500. I use them in Step 6. Kubernetes uses `/healthz` for its health probes.

## The Terraform file

The file starts with two more providers, `tehcyx/kind` and `hashicorp/kubernetes` 3.6.0, and then keeps the pieces from Part 3. These are the new parts. First, the Kubernetes provider is configured from the cluster that Terraform creates in the same file:

```hcl
provider "kubernetes" {
  host                   = kind_cluster.demo.endpoint
  client_certificate     = kind_cluster.demo.client_certificate
  client_key             = kind_cluster.demo.client_key
  cluster_ca_certificate = kind_cluster.demo.cluster_ca_certificate
}
```

The cluster itself is a single node. The `extra_port_mappings` block publishes the node's port 30080 on my Mac's port 8080:

```hcl
resource "kind_cluster" "demo" {
  name           = "tfdemo"
  wait_for_ready = true

  kind_config {
    kind        = "Cluster"
    api_version = "kind.x-k8s.io/v1alpha4"

    node {
      role = "control-plane"

      extra_port_mappings {
        container_port = 30080
        host_port      = 8080
      }
    }
  }
}
```

The database container now joins the `kind` network, which exists once the cluster does:

```hcl
  networks_advanced {
    name = "kind"
  }
```

The pods run an image that I build locally, so Terraform builds it and loads it into the cluster node. The image tag is the first eight characters of a fingerprint of the source files, so a code change gives a new tag, and the Deployment notices:

```hcl
locals {
  source_hash = sha1(join("", [
    for f in sort(fileset("${path.module}/app", "*")) :
    filesha1("${path.module}/app/${f}")
  ]))
  site_image = "terraform-demo-site:${substr(local.source_hash, 0, 8)}"
}

resource "terraform_data" "load_image" {
  triggers_replace = [docker_image.site.image_id, kind_cluster.demo.id]

  provisioner "local-exec" {
    command = "docker save ${local.site_image} | docker exec -i tfdemo-control-plane ctr --namespace=k8s.io images import --all-platforms -"
  }
}
```

Then the Kubernetes objects. A namespace and a Secret that holds the connection string:

```hcl
resource "kubernetes_namespace_v1" "demo" {
  metadata {
    name = "demo"
  }

  depends_on = [kind_cluster.demo]
}

resource "kubernetes_secret_v1" "db" {
  metadata {
    name      = "db-connection"
    namespace = kubernetes_namespace_v1.demo.metadata[0].name
  }

  data = {
    DB_CONNECTION = "Server=terraform-demo-db;Database=ShopDemo;User Id=sa;Password=${random_password.sa.result};TrustServerCertificate=True"
  }
}
```

The Deployment is the heart of it. It declares the number of copies, how to update them, and two health probes:

```hcl
resource "kubernetes_deployment_v1" "site" {
  metadata {
    name      = "site"
    namespace = kubernetes_namespace_v1.demo.metadata[0].name
  }

  spec {
    replicas = var.replicas

    selector {
      match_labels = {
        app = "site"
      }
    }

    strategy {
      type = "RollingUpdate"

      rolling_update {
        max_surge       = "1"
        max_unavailable = "0"
      }
    }

    template {
      metadata {
        labels = {
          app = "site"
        }
      }

      spec {
        container {
          name              = "site"
          image             = local.site_image
          image_pull_policy = "IfNotPresent"

          port {
            container_port = 8080
          }

          env {
            name  = "SITE_TITLE"
            value = var.site_title
          }

          env {
            name  = "SITE_COLOR"
            value = var.site_color
          }

          env {
            name = "DB_CONNECTION"

            value_from {
              secret_key_ref {
                name = kubernetes_secret_v1.db.metadata[0].name
                key  = "DB_CONNECTION"
              }
            }
          }

          readiness_probe {
            http_get {
              path = "/healthz"
              port = 8080
            }

            period_seconds    = 2
            failure_threshold = 2
          }

          liveness_probe {
            http_get {
              path = "/healthz"
              port = 8080
            }

            initial_delay_seconds = 5
            period_seconds        = 5
            failure_threshold     = 3
          }
        }
      }
    }
  }

  depends_on = [terraform_data.load_image, terraform_data.db_schema]
}
```

Three things in the Deployment matter for the steps below:

- **`strategy` with `max_unavailable = "0"`** means Kubernetes starts a new pod and waits until it is ready before stopping an old one.
- **The readiness probe** asks `/healthz` every 2 seconds. After two failures, Kubernetes takes the pod out of the Service, so visitors stop reaching it.
- **The liveness probe** asks `/healthz` every 5 seconds. After three failures, Kubernetes restarts the container.

Finally the Service, which gives one stable port in front of all of the pods:

```hcl
resource "kubernetes_service_v1" "site" {
  metadata {
    name      = "site"
    namespace = kubernetes_namespace_v1.demo.metadata[0].name
  }

  spec {
    type = "NodePort"

    selector = {
      app = "site"
    }

    port {
      port        = 80
      target_port = 8080
      node_port   = 30080
    }
  }
}
```

## Step 1: create everything

```PROMPT
terraform init
terraform plan
terraform apply -auto-approve
```

The plan said `Plan: 12 to add, 0 to change, 0 to destroy.` The password and the Secret's data were hidden as `(sensitive value)`, as in Part 3. The apply went in dependency order. The cluster took 26 seconds, the database container 12, and the whole run about 40:

```
kind_cluster.demo: Creation complete after 26s
kubernetes_namespace_v1.demo: Creation complete after 0s
kubernetes_secret_v1.db: Creation complete after 0s
kubernetes_service_v1.site: Creation complete after 0s
terraform_data.load_image: Creation complete after 3s
docker_container.db: Creation complete after 12s
terraform_data.db_schema: Creation complete after 0s
kubernetes_deployment_v1.site: Creation complete after 2s

Apply complete! Resources: 12 added, 0 changed, 0 destroyed.
```

Then I looked at the cluster with `kubectl`:

```
$ kubectl -n demo get pods,svc
NAME                        READY   STATUS    RESTARTS   AGE
pod/site-5b8cf6cccc-559pd   1/1     Running   0          5s
pod/site-5b8cf6cccc-7vfzf   1/1     Running   0          5s
pod/site-5b8cf6cccc-jl7n7   1/1     Running   0          5s

NAME           TYPE       CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
service/site   NodePort   10.96.199.118   <none>        80:30080/TCP   17s
```

I sent requests to `http://localhost:8080` for six seconds. All 51 succeeded, and they were spread across all three pods. One port, three copies: that is the Service load balancing.

![](assets/images/terraformdocker4/step1-first-visit.webp)
*The site on port 8080. The "Served by container" name is now a pod name, and the visits are counted per pod*

Docker Desktop shows only two containers. The pods are not among them, because they run inside the node:

![](assets/images/terraformdocker4/docker-desktop-containers-kind.webp)
*Docker Desktop: the kind node, which publishes 8080 to its port 30080, and the SQL Server container. The three pods are inside the node container*

## Step 2: delete a pod

I deleted one pod by hand, with Kubernetes, not Terraform:

```
$ kubectl -n demo delete pod site-5b8cf6cccc-559pd --wait=false

$ kubectl -n demo get pods
NAME                    READY   STATUS    RESTARTS   AGE
site-5b8cf6cccc-7vfzf   1/1     Running   0          2m21s
site-5b8cf6cccc-jl7n7   1/1     Running   0          2m21s
site-5b8cf6cccc-qpb2k   1/1     Running   0          1s
```

A new pod, `qpb2k`, was already running one second later. While I did this, a program sent a request every tenth of a second for 12 seconds. All 105 requests succeeded. Then I asked Terraform:

```PROMPT
terraform plan
```

```
No changes. Your infrastructure matches the configuration.
```

Terraform did not notice and did not need to. The Deployment still says three copies, and there are three copies. Kubernetes put the pod back without Terraform being involved.

## Step 3: delete the Deployment

Now the opposite. I deleted the Deployment itself:

```
$ kubectl -n demo delete deployment site
deployment.apps "site" deleted from demo namespace

$ kubectl -n demo get pods
No resources found in demo namespace.
```

Eight seconds later there were still no pods, and a request to the site failed. Nothing in Kubernetes recreated it, because the Deployment was the thing that asked for the pods. Terraform knew:

```PROMPT
terraform plan
```

```
# kubernetes_deployment_v1.site will be created

Plan: 1 to add, 0 to change, 0 to destroy.
```

```
kubernetes_deployment_v1.site: Creation complete after 4s
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

Of 104 requests sent during the recovery, 96 succeeded and 8 failed in the first couple of seconds, before the new pods were ready. Once the Deployment existed again, Kubernetes created the pods.

## Step 4: scale with Terraform

I changed `replicas` in `terraform.tfvars` from 3 to 5:

```PROMPT
terraform plan
```

```
# kubernetes_deployment_v1.site will be updated in-place
  ~ spec {
      ~ replicas = "3" -> "5"

Plan: 0 to add, 1 to change, 0 to destroy.
```

One change in place, nothing destroyed. The apply took 2 seconds, and Kubernetes did the work:

```
$ kubectl -n demo get pods
NAME                    READY   STATUS    RESTARTS   AGE
site-5b8cf6cccc-2xnhl   1/1     Running   0          1s
site-5b8cf6cccc-59xdb   1/1     Running   0          1s
site-5b8cf6cccc-drtqr   1/1     Running   0          21s
site-5b8cf6cccc-fc8mp   1/1     Running   0          21s
site-5b8cf6cccc-m5blf   1/1     Running   0          21s
```

The three old pods were not touched. In Part 2, scaling meant Terraform creating containers one by one. Here Terraform changes a number and Kubernetes carries it out. I sent requests for 8 seconds: all 69 succeeded, spread over five pods.

## Step 5: roll out new code

I edited `Program.cs` again: the version became 4.1 and I added a card saying the shop opens from 9am to 5pm. Then, while a program sent ten requests a second, I ran `terraform apply`.

```PROMPT
terraform plan
```

```
# docker_image.site must be replaced
    ~ name = "terraform-demo-site:9e96157b" -> "terraform-demo-site:a466eb04" # forces replacement
# kubernetes_deployment_v1.site will be updated in-place
    ~ image = "terraform-demo-site:9e96157b" -> "terraform-demo-site:a466eb04"
# terraform_data.load_image must be replaced

Plan: 2 to add, 1 to change, 2 to destroy.
```

Terraform rebuilt the image, loaded it into the node, and changed one thing in the Deployment: the image tag. It did not touch the pods. Kubernetes saw the new tag and rolled the pods over. The apply finished its Deployment change in 7 seconds. Afterwards:

```
$ kubectl -n demo get rs
NAME              DESIRED   CURRENT   READY   AGE
site-5b8cf6cccc   0         0         0       54s
site-6b849898fc   5         5         5       8s
```

The old ReplicaSet was scaled down to zero and the new one to five. During the apply, the requests showed the rollover:

```
requests: 349   status: 200 x 348, failed x 1
versions seen: 4.0 x 101, 4.1 x 247
```

Version 4.0 and 4.1 answered side by side for about three seconds, and then only 4.1. That is the difference from Parts 2 and 3. There, Terraform replaced the containers and the site was down for a moment. Here the site stayed up.

![](assets/images/terraformdocker4/rolling-update.svg)
*Kubernetes replaced the pods one at a time while the Service kept serving. Terraform changed only the image tag*

I want to be exact: it was not perfect. One request out of 349 failed, about 12 seconds into the run, as the old pods were being stopped. I did not investigate why. A request that is already in flight when its pod is stopped can fail, and the usual fix is to let a pod finish its requests before it exits. This is much better than replacing containers, but it is not magic.

![](assets/images/terraformdocker4/step5-rolling-update.webp)
*Version 4.1 with the new card. The table also lists the pods that no longer exist, because their counts live in the database*

## Step 6: break one copy

A pod that is running but broken is the hardest case. I picked one pod, opened a tunnel to it with `kubectl port-forward`, and called its `/break` address:

```
$ curl localhost:9000/break
"this copy is now broken"

$ curl -s -o /dev/null -w "%{http_code}" localhost:9000/
500
```

While a program sent requests through the Service, I watched the pods every two seconds. This is what I saw, with the pod's name shortened to its last five letters and its restart count in brackets:

```
+6s   6xnr2=1/1(r0)  ...other four 1/1   endpoints: 5
+9s   6xnr2=0/1(r0)  ...other four 1/1   endpoints: 4
+15s  6xnr2=0/1(r0)  ...other four 1/1   endpoints: 4
+17s  6xnr2=1/1(r1)  ...other four 1/1   endpoints: 5
```

In order:

1. **Within a few seconds of breaking it**, the readiness probe failed twice. The pod went from `1/1` to `0/1`, and Kubernetes took it out of the Service. The number of endpoints fell from 5 to 4. Visitors stopped reaching it.
2. **Roughly a dozen seconds after I broke it**, the liveness probe had failed three times. Kubernetes restarted the container. The restart count went from 0 to 1, and the pod became `1/1` again, so the endpoints returned to 5. The restart reset the broken flag, because the flag only lives in the running program.

Of the 395 requests sent during this time, 391 succeeded and 4 failed with HTTP 500. They were the requests that reached the broken pod in the first second, before Kubernetes removed it. Then I asked Terraform:

```
No changes. Your infrastructure matches the configuration.
```

Again, Terraform saw nothing wrong, because as far as it is concerned the Deployment is exactly as declared. A pod that is running but unhealthy is a runtime problem, and the probes handle it.

:::watch-it
This is what I could not do with plain Docker in Parts 2 and 3. A Docker container can be marked unhealthy, but nothing takes it out of rotation or restarts it. Kubernetes's probes are what make "a broken copy" a non-event.
:::

## Step 7: destroy

```PROMPT
terraform destroy
```

```
kind_cluster.demo: Destruction complete after 0s

Destroy complete! Resources: 12 destroyed.
```

Docker Desktop showed an empty Containers list:

![](assets/images/terraformdocker4/docker-desktop-containers-destroyed.webp)
*After destroy, Docker Desktop had no containers left: the kind node and the database were both gone*

The cluster, the namespace, the Deployment, the database container, the volume, the web image and the generated password all went. The `mssql/server` image stayed in my local Docker because I set `keep_locally = true` on it, as in Part 3. The cluster's entry was also removed from my `~/.kube/config`. One thing was left behind: the Docker network called `kind`, which kind creates. I removed it by hand with `docker network rm kind`.

## Who did what

| What happened | Who dealt with it |
|---|---|
| Create the cluster, database, Secret, Deployment and Service | Terraform |
| A pod was deleted | Kubernetes, in about a second. Terraform saw no difference |
| The Deployment was deleted | Terraform, at the next apply. Kubernetes did not know it was meant to exist |
| Scale from 3 to 5 | Terraform changed a number. Kubernetes started the pods |
| New code | Terraform changed the image tag. Kubernetes did the rolling update |
| A pod broke | Kubernetes took it out of the Service and restarted it. Terraform saw nothing |

:::bullet-points
- Terraform and Kubernetes do different jobs, and they meet at the objects: Terraform declares a Deployment, and Kubernetes keeps its pods running.
- Terraform acts when I run it. Kubernetes acts all the time.
- Anything Kubernetes creates for me, such as pods, it also repairs. Anything Terraform created, such as the Deployment itself, only Terraform repairs.
- Terraform could create the cluster and the objects in it from one file, in dependency order.
- Probes turn a broken copy into a non-event: readiness stops traffic, liveness restarts it.
:::

## Where this falls short

- **One state, one file.** I created the cluster and the objects inside it in one configuration. The Kubernetes provider is configured from the cluster that Terraform creates in the same run, which can be fragile. Real projects usually create the cluster in one configuration and deploy the workloads from another.
- **Terraform is not the usual way to deploy apps.** Many teams use YAML, Helm or a GitOps tool for the objects in the cluster, and Terraform only for the cluster and the infrastructure around it. My 2021 [Kubernetes post](/posts/kubernetes/) shows the YAML way.
- **The image loading is a shortcut.** I load the web image into the node with `docker save` and `ctr`. A real cluster pulls images from a registry.
- **The Service is local.** A node port published on my laptop is not how a cloud cluster is exposed. There you would use a load balancer or an ingress.
- **The database sits outside the cluster.** That was forced by the Intel-only image, but it is also common. Running a database inside Kubernetes needs persistent volumes and more care.
- **One node, one laptop.** This shows how the pieces behave. It does not give real availability.
- **The leftover network.** Terraform did not remove Docker's `kind` network, so I did.
- **The secret is in the state file.** The same warning as in Part 3 applies, and [Part 6](/posts/terraformdocker6/) shows where the state can live instead.

[Part 5](/posts/terraformdocker5/) takes this further: it runs dev, UAT and prod from one shared module on this kind of cluster, and moves a change through them.

*Everything in this post ran on Docker Desktop on my own machine, with Terraform 1.17.2, the `tehcyx/kind` provider 0.13.0, the `hashicorp/kubernetes` provider 3.6.0, the `kreuzwerker/docker` provider 3.9.0, the `hashicorp/random` provider 3.9.1, a kind node running Kubernetes 1.37.0, and Microsoft's public .NET 10 and `mssql/server:2022-latest` images.*
