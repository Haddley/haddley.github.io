terraform {
  backend "pg" {
    schema_name          = "dev"
    skip_schema_creation = true
    skip_table_creation  = true
    skip_index_creation  = true
  }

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

  environment = "dev"
  site_title  = "Shop (dev)"
  site_color  = "#2563eb"
  instances   = 1
  node_port   = 30180
  host_port   = 8180
}

output "url" {
  value = module.shop.url
}
