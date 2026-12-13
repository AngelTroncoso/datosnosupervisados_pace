output "amplify_app_id" {
  description = "ID de la aplicación en AWS Amplify"
  value       = aws_amplify_app.pace_app.id
}

output "amplify_default_domain" {
  description = "Dominio por defecto de la app en Amplify"
  value       = aws_amplify_app.pace_app.default_domain
}
