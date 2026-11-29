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
  type = list(object({
    name  = string
    color = string
    port  = number
  }))
  default = [
    { name = "blue", color = "#2563eb", port = 8080 },
    { name = "green", color = "#16a34a", port = 8081 },
    { name = "amber", color = "#d97706", port = 8082 },
  ]
}

resource "docker_image" "site" {
  name         = "terraform-demo-site:fe"
  keep_locally = true

  build {
    context = "${path.module}/../app"
  }
}

resource "docker_container" "site" {
  count = length(var.copies)
  name  = "terraform-demo-site-${var.copies[count.index].name}"
  image = docker_image.site.image_id

  env = [
    "SITE_TITLE=Copy ${var.copies[count.index].name}",
    "SITE_COLOR=${var.copies[count.index].color}",
  ]

  ports {
    internal = 8080
    external = var.copies[count.index].port
  }
}
