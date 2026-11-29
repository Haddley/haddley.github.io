terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "copies" {
  type = map(object({
    color = string
    port  = number
  }))
  default = {
    blue  = { color = "#2563eb", port = 8080 }
    green = { color = "#16a34a", port = 8081 }
    amber = { color = "#d97706", port = 8082 }
  }
}

resource "docker_image" "site" {
  name         = "terraform-demo-site:fe"
  keep_locally = true

  build {
    context = "${path.module}/../app"
  }
}

resource "docker_container" "site" {
  for_each = var.copies
  name     = "terraform-demo-site-${each.key}"
  image    = docker_image.site.image_id

  env = [
    "SITE_TITLE=Copy ${each.key}",
    "SITE_COLOR=${each.value.color}",
  ]

  ports {
    internal = 8080
    external = each.value.port
  }
}
