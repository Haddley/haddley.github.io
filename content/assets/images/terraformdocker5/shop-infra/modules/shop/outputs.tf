output "url" {
  description = "Where this environment answers on my machine."
  value       = "http://localhost:${var.host_port}"
}

output "namespace" {
  description = "The Kubernetes namespace that holds this environment."
  value       = kubernetes_namespace_v1.env.metadata[0].name
}

output "database_container" {
  description = "Name of the SQL Server container for this environment."
  value       = docker_container.db.name
}
