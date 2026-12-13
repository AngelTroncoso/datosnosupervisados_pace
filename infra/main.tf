resource "aws_amplify_app" "pace_app" {
  name         = var.app_name
  repository   = var.github_repo
  access_token = var.github_token

  build_spec = <<-EOT
    version: 1
    frontend:
      phases:
        preBuild:
          commands:
            - npm ci
        build:
          commands:
            - npm run build
      artifacts:
        baseDirectory: build
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
  EOT

  custom_rule {
    source = "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>"
    target = "/index.html"
    status = "200"
  }

  environment_variables = {
    REACT_APP_ENV = "production"
  }
}

resource "aws_amplify_branch" "main" {
  app_id            = aws_amplify_app.pace_app.id
  branch_name       = var.branch
  enable_auto_build = true
}
