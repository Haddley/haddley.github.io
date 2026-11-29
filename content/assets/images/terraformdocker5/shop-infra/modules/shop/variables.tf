variable "environment" {
  type        = string
  description = "Short name of the environment, such as dev or prod. It names the namespace and prefixes the database resources."
}

variable "site_title" {
  type    = string
  default = "Hello from Terraform"
}

variable "site_color" {
  type    = string
  default = "#2563eb"
}

variable "instances" {
  type        = number
  default     = 1
  description = "How many pods of the web site to run."
}

variable "node_port" {
  type        = number
  description = "The cluster port that this environment's Service listens on."
}

variable "host_port" {
  type        = number
  description = "The port on my machine that the platform maps to node_port. Used only for the output."
}

variable "cluster_node" {
  type        = string
  default     = "shop-control-plane"
  description = "Name of the Docker container that is the cluster's node. The web image is loaded into it."
}
