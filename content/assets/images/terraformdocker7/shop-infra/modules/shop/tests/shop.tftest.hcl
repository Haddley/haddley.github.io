# These tests plan the module against mocked providers, so they need no Docker and no cluster.
mock_provider "docker" {}
mock_provider "kubernetes" {}
mock_provider "random" {}

variables {
  environment = "uat"
  site_title  = "Shop (UAT)"
  site_color  = "#7c3aed"
  instances   = 2
  node_port   = 30280
  host_port   = 8280
}

run "names_follow_the_environment" {
  command = plan

  assert {
    condition     = kubernetes_namespace_v1.env.metadata[0].name == "uat"
    error_message = "The namespace should be named after the environment."
  }

  assert {
    condition     = docker_container.db.name == "uat-db" && docker_volume.sqldata.name == "uat-sqldata"
    error_message = "The database container and volume should start with the environment name."
  }
}

run "pods_match_instances" {
  command = plan

  assert {
    condition     = tonumber(kubernetes_deployment_v1.site.spec[0].replicas) == 2
    error_message = "The Deployment should run as many pods as the instances input."
  }
}

run "service_uses_the_node_port" {
  command = plan

  assert {
    condition     = kubernetes_service_v1.site.spec[0].port[0].node_port == 30280
    error_message = "The Service should listen on the node port that the environment passes."
  }
}

run "rejects_a_bad_environment_name" {
  command = plan

  variables {
    environment = "Prod Env"
  }

  expect_failures = [var.environment]
}

run "rejects_too_many_pods" {
  command = plan

  variables {
    instances = 11
  }

  expect_failures = [var.instances]
}
