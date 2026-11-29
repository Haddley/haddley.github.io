terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
    random = {
      source  = "hashicorp/random"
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

resource "random_password" "sa" {
  length      = 20
  min_upper   = 2
  min_lower   = 2
  min_numeric = 2
  min_special = 1
  special     = true
  # Characters that are safe in a connection string
  override_special = "!#-_"
}

resource "docker_network" "demo" {
  name = "terraform-demo-net"
}

resource "docker_volume" "sqldata" {
  name = "terraform-demo-sqldata"

  lifecycle {
    prevent_destroy = true
  }
}

resource "docker_image" "sql" {
  name         = "mcr.microsoft.com/mssql/server:2022-latest"
  platform     = "linux/amd64"
  keep_locally = true
}

resource "docker_container" "db" {
  name  = "terraform-demo-db"
  image = docker_image.sql.image_id

  env = [
    "ACCEPT_EULA=Y",
    "MSSQL_SA_PASSWORD=${random_password.sa.result}",
  ]

  networks_advanced {
    name = docker_network.demo.name
  }

  volumes {
    volume_name    = docker_volume.sqldata.name
    container_path = "/var/opt/mssql"
  }

  healthcheck {
    test         = ["CMD-SHELL", "/opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P \"$MSSQL_SA_PASSWORD\" -Q 'SELECT 1' || exit 1"]
    interval     = "5s"
    timeout      = "3s"
    retries      = 20
    start_period = "5s"
  }

  wait         = true
  wait_timeout = 120
}

resource "terraform_data" "db_schema" {
  triggers_replace = [
    filesha1("${path.module}/db/init.sql"),
    docker_container.db.id,
  ]

  provisioner "local-exec" {
    command = "docker cp ${path.module}/db/init.sql terraform-demo-db:/tmp/init.sql && docker exec -e SQLCMDPASSWORD=\"$SA_PASSWORD\" terraform-demo-db /opt/mssql-tools18/bin/sqlcmd -C -b -S localhost -U sa -i /tmp/init.sql"

    environment = {
      SA_PASSWORD = random_password.sa.result
    }
  }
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
    "DB_CONNECTION=Server=terraform-demo-db;Database=ShopDemo;User Id=sa;Password=${random_password.sa.result};TrustServerCertificate=True",
  ]

  networks_advanced {
    name = docker_network.demo.name
  }

  depends_on = [terraform_data.db_schema]

  ports {
    internal = 8080
    external = 8080 + count.index
  }
}

output "urls" {
  value = [for c in docker_container.site : "http://localhost:${c.ports[0].external}"]
}
