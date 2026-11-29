terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {}

variable "external_port" {
  type    = number
  default = 8080
}

resource "docker_image" "nginx" {
  name         = "nginx:alpine"
  keep_locally = true
}

resource "docker_container" "web" {
  name  = "terraform-demo-web"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.external_port
  }

  upload {
    file    = "/usr/share/nginx/html/index.html"
    content = "<h1>Hello from Terraform</h1>\n"
  }
}

output "url" {
  value = "http://localhost:${var.external_port}"
}
