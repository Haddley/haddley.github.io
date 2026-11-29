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

locals {
  # One database role and one schema for each Terraform directory.
  directories = toset(["platform", "dev", "uat", "prod"])
}

resource "random_password" "admin" {
  length  = 24
  special = false
}

resource "random_password" "role" {
  for_each = local.directories
  length   = 24
  special  = false
}

resource "docker_volume" "pgdata" {
  name = "tfstate-pgdata"
}

resource "docker_image" "postgres" {
  name         = "postgres:17-alpine"
  keep_locally = true
}

resource "docker_container" "pg" {
  name  = "tfstate-db"
  image = docker_image.postgres.image_id

  env = [
    "POSTGRES_DB=terraform_state",
    "POSTGRES_USER=admin",
    "POSTGRES_PASSWORD=${random_password.admin.result}",
  ]

  ports {
    internal = 5432
    external = 5544
  }

  volumes {
    volume_name    = docker_volume.pgdata.name
    container_path = "/var/lib/postgresql/data"
  }

  healthcheck {
    test     = ["CMD-SHELL", "pg_isready -U admin -d terraform_state"]
    interval = "3s"
    timeout  = "3s"
    retries  = 20
  }

  wait         = true
  wait_timeout = 60
}

# The backend numbers its state rows from one shared sequence. It is created once, before the roles.
resource "terraform_data" "sequence" {
  triggers_replace = [docker_container.pg.id]

  provisioner "local-exec" {
    command = "docker exec -e PGPASSWORD=\"$ADMIN_PASSWORD\" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c \"CREATE SEQUENCE public.global_states;\""

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
    }
  }
}

# A role for each directory, and a schema and state table that only that role can use.
# The backend is told to skip creating its own tables, so no role needs rights outside its schema.
resource "terraform_data" "role" {
  for_each = local.directories

  triggers_replace = [docker_container.pg.id]
  depends_on       = [terraform_data.sequence]

  provisioner "local-exec" {
    command = <<-EOT
      docker exec -e PGPASSWORD="$ADMIN_PASSWORD" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c "
        CREATE ROLE ${each.key} LOGIN PASSWORD '$ROLE_PASSWORD';
        CREATE SCHEMA ${each.key} AUTHORIZATION ${each.key};
        REVOKE ALL ON SCHEMA ${each.key} FROM PUBLIC;
        CREATE TABLE ${each.key}.states (id bigint NOT NULL DEFAULT nextval('public.global_states') PRIMARY KEY, name text, data text);
        CREATE UNIQUE INDEX states_by_name ON ${each.key}.states (name);
        ALTER TABLE ${each.key}.states OWNER TO ${each.key};"
    EOT

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
      ROLE_PASSWORD  = random_password.role[each.key].result
    }
  }
}

# Every role may draw numbers from the shared sequence. One statement, after all the roles exist.
resource "terraform_data" "sequence_grants" {
  triggers_replace = [docker_container.pg.id]
  depends_on       = [terraform_data.role]

  provisioner "local-exec" {
    command = "docker exec -e PGPASSWORD=\"$ADMIN_PASSWORD\" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c \"GRANT USAGE ON SEQUENCE public.global_states TO platform, dev, uat, prod;\""

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
    }
  }
}

# The environments may read the platform's state, and nothing more: no writing, and no other schema.
resource "terraform_data" "platform_read" {
  triggers_replace = [docker_container.pg.id]
  depends_on       = [terraform_data.role]

  provisioner "local-exec" {
    command = "docker exec -e PGPASSWORD=\"$ADMIN_PASSWORD\" tfstate-db psql -U admin -d terraform_state -v ON_ERROR_STOP=1 -c \"GRANT USAGE ON SCHEMA platform TO dev, uat, prod; GRANT SELECT ON platform.states TO dev, uat, prod;\""

    environment = {
      ADMIN_PASSWORD = random_password.admin.result
    }
  }
}

output "connection_strings" {
  description = "One connection string for each directory. Each role can reach only its own schema."
  sensitive   = true
  value = {
    for d in local.directories :
    d => "postgres://${d}:${random_password.role[d].result}@localhost:5544/terraform_state?sslmode=disable"
  }
}
