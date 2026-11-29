terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "site_title" {
  type    = string
  default = "Hello from Terraform"
}

variable "site_color" {
  type    = string
  default = "#2563eb"
}

variable "instances" {
  type    = number
  default = 1
}

resource "docker_image" "site" {
  name = "terraform-demo-site:latest"

  build {
    context = "${path.module}/app"
  }

  triggers = {
    source_hash = sha1(join("", [
      for f in sort(fileset("${path.module}/app", "*")) :
      filesha1("${path.module}/app/${f}")
    ]))
  }
}

resource "docker_container" "site" {
  count = var.instances
  name  = "terraform-demo-site-${count.index + 1}"
  image = docker_image.site.image_id

  env = [
    "SITE_TITLE=${var.site_title}",
    "SITE_COLOR=${var.site_color}",
  ]

  ports {
    internal = 8080
    external = 8080 + count.index
  }
}

output "urls" {
  value = [for c in docker_container.site : "http://localhost:${c.ports[0].external}"]
}
