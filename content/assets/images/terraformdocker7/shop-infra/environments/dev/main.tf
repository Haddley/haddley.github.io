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

variable "platform_state_conn" {
  type        = string
  sensitive   = true
  description = "A connection string that may read the platform directory's state."
}

# The cluster belongs to the platform directory. Read its details from that directory's state.
data "terraform_remote_state" "platform" {
  backend = "pg"

  config = {
    conn_str             = var.platform_state_conn
    schema_name          = "platform"
    skip_schema_creation = true
    skip_table_creation  = true
    skip_index_creation  = true
  }
}

provider "kubernetes" {
  host                   = data.terraform_remote_state.platform.outputs.endpoint
  cluster_ca_certificate = data.terraform_remote_state.platform.outputs.cluster_ca_certificate
  client_certificate     = data.terraform_remote_state.platform.outputs.client_certificate
  client_key             = data.terraform_remote_state.platform.outputs.client_key
}

module "shop" {
  source = "git::file:///path/to/shop-infra//modules/shop?ref=v1.3.0"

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
