# PACE Data Analysis

Aplicación web para análisis de datos no supervisados siguiendo la **metodología PACE de Google** (Plan → Analyze → Construct → Execute). Permite cargar archivos CSV o Excel y realizar segmentación por clustering K-Means con visualizaciones interactivas.

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, Create React App |
| Estilos | Tailwind CSS 3 |
| Parseo de datos | PapaParse (CSV), SheetJS/xlsx (Excel) |
| Estadísticas | simple-statistics |
| Visualización | Recharts |
| Exportación | jsPDF |
| Infraestructura | AWS Amplify + Terraform |
| CI/CD | GitHub Actions |

## Setup local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```

La aplicación abrirá en `http://localhost:3000`.

## Cómo usar la aplicación

1. **Plan** — Escribe el objetivo del análisis y carga tu archivo CSV/Excel (o usa los datos de ejemplo incluidos). Selecciona las columnas numéricas a analizar.
2. **Analyze** — Revisa estadísticas descriptivas (media, mediana, desviación estándar, cuartiles), outliers detectados por el método IQR, y la matriz de correlación de Pearson.
3. **Construct** — Elige el número de clusters K (2–8) y explora la segmentación K-Means mediante scatter plots y gráficas de barras.
4. **Execute** — Consulta el resumen completo de hallazgos y exporta el reporte en PDF o TXT.

## Despliegue en AWS Amplify con Terraform

### Requisitos previos

- Cuenta AWS (capa gratuita disponible)
- Repositorio GitHub con el código
- Terraform instalado

### Instalar Terraform en Windows

```powershell
winget install --id Hashicorp.Terraform
```

Verifica la instalación:

```powershell
terraform -version
```

### Variables que debes configurar

| Variable | Descripción |
|----------|-------------|
| `github_repo` | URL de tu repositorio GitHub (ej. `https://github.com/usuario/pace-app`) |
| `github_token` | Personal Access Token de GitHub con permisos `repo` y `admin:repo_hook` |
| `app_name` | Nombre de la app en Amplify (default: `pace-data-analysis`) |
| `branch` | Rama a desplegar (default: `main`) |
| `aws_region` | Región AWS (default: `us-east-1`) |

### Pasos de despliegue

> **Recomendación de seguridad:** Nunca pases el `github_token` directamente en la línea de comandos — queda guardado en el historial del shell. Usa un archivo `terraform.tfvars` (que ya está en `.gitignore`) o variables de entorno con el prefijo `TF_VAR_`:
>
> ```powershell
> # Opción A — archivo terraform.tfvars (recomendado)
> # Crea infra/terraform.tfvars con:
> # github_repo   = "https://github.com/tu-usuario/tu-repo"
> # github_token  = "ghp_xxxxxxxxxxxx"
>
> # Opción B — variables de entorno
> $env:TF_VAR_github_repo   = "https://github.com/tu-usuario/tu-repo"
> $env:TF_VAR_github_token  = "ghp_xxxxxxxxxxxx"
> ```

```bash
# 1. Ir al directorio de infraestructura
cd infra

# 2. Inicializar Terraform
terraform init

# 3. Revisar el plan de cambios (usar tfvars o TF_VAR_ env, ver nota arriba)
terraform plan

# 4. Aplicar la infraestructura
terraform apply
```

## Estructura del proyecto

```
amplify/
├── public/
│   ├── index.html
│   └── sample-data.csv      # Dataset de ejemplo (50 clientes ficticios)
├── src/
│   ├── components/           # Componentes por fase PACE
│   ├── utils/                # Lógica de datos, estadísticas, clustering, exportación
│   ├── App.jsx
│   ├── index.js
│   └── index.css
├── .github/workflows/        # CI/CD con GitHub Actions
├── infra/                    # Terraform para AWS Amplify
└── package.json
```
