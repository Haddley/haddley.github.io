terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

# The cluster is created by the platform directory, which writes this kubeconfig file.
provider "kubernetes" {
  config_path = "${path.module}/../../platform/kubeconfig"
}

module "shop" {
  source = "git::file:///path/to/shop-infra//modules/shop?ref=v1.2.0"

  environment = "uat"
  site_title  = "Shop (UAT)"
  site_color  = "#7c3aed"
  instances   = 2
  node_port   = 30280
  host_port   = 8280
}

output "url" {
  value = module.shop.url
}
