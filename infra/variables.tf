variable "app_name" {
  description = "Nombre de la aplicación en Amplify"
  type        = string
  default     = "pace-data-analysis"
}

variable "github_repo" {
  description = "URL del repositorio GitHub (https://github.com/user/repo)"
  type        = string
}

variable "github_token" {
  description = "GitHub personal access token para Amplify"
  type        = string
  sensitive   = true
}

variable "branch" {
  description = "Rama a desplegar"
  type        = string
  default     = "master"
}

variable "aws_region" {
  description = "Región AWS"
  type        = string
  default     = "us-east-1"
}
