terraform {
  backend "pg" {
    schema_name          = "platform"
    skip_schema_creation = true
    skip_table_creation  = true
    skip_index_creation  = true
  }

  required_providers {
    kind = {
      source  = "tehcyx/kind"
      version = "~> 0.9"
    }
  }
}

provider "kind" {}

# One cluster for all three environments. It publishes one node port per environment.
resource "kind_cluster" "shop" {
  name            = "shop"
  kubeconfig_path = "${path.module}/kubeconfig"
  wait_for_ready  = true

  kind_config {
    kind        = "Cluster"
    api_version = "kind.x-k8s.io/v1alpha4"

    node {
      role = "control-plane"

      extra_port_mappings {
        container_port = 30180
        host_port      = 8180
      }

      extra_port_mappings {
        container_port = 30280
        host_port      = 8280
      }

      extra_port_mappings {
        container_port = 30380
        host_port      = 8380
      }
    }
  }
}

output "kubeconfig_path" {
  value = kind_cluster.shop.kubeconfig_path
}

# What the environments need to reach the cluster. They read these from this directory's state.
output "endpoint" {
  value = kind_cluster.shop.endpoint
}

output "cluster_ca_certificate" {
  value     = kind_cluster.shop.cluster_ca_certificate
  sensitive = true
}

output "client_certificate" {
  value     = kind_cluster.shop.client_certificate
  sensitive = true
}

output "client_key" {
  value     = kind_cluster.shop.client_key
  sensitive = true
}
