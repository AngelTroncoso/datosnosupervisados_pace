<div align="center">

![ClinPACE Banner](./public/banner.svg)

# ClinPACE — Plataforma de Análisis Clínico

[![React](https://img.shields.io/badge/React-18.2-61dafb?style=flat-square&logo=react&logoColor=white&labelColor=20232a)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=0f172a)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-2.9-22c55e?style=flat-square&logo=chartdotjs&logoColor=white&labelColor=0f172a)](https://recharts.org/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-a855f7?style=flat-square&logo=opensourceinitiative&logoColor=white&labelColor=1e1b4b)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-f59e0b?style=flat-square&logo=semanticrelease&logoColor=white&labelColor=1c1917)](package.json)

> Plataforma web de análisis estadístico clínico basada en la metodología **PACE** — Plan, Analyze, Construct, Execute.

</div>

---

## Inicio rápido

```bash
git clone https://github.com/AngelTroncoso/haackaton-cf.git
cd haackaton-cf
npm install
npm start
```

Luego carga el CSV de prueba desde `public/sample_clinical_data.csv` en la interfaz.

## Stack

| Tecnología | Uso |
|---|---|
| React 18 | UI y estado de la aplicación |
| Tailwind CSS | Estilos utility-first |
| Recharts | Visualizaciones y gráficos interactivos |
| PapaParse | Parsing de archivos CSV |
| jsPDF | Generación de reportes en PDF |
| simple-statistics | Cálculos estadísticos descriptivos |
| xlsx | Soporte para archivos Excel |

Desplegado en **Vercel** desde GitHub con CI/CD automático.

---

## Metodología PACE

| Fase | Nombre | Qué hace |
|---|---|---|
| **P** | Plan | Configuración del estudio y selección de variables |
| **A** | Analyze | Análisis estadístico descriptivo y detección de outliers |
| **C** | Construct | Modelado, clustering y reducción de dimensionalidad |
| **E** | Execute | Resultados, visualizaciones e informe final |

---

## Dataset de prueba

El archivo `public/sample_clinical_data.csv` contiene 80 registros ficticios de pacientes con análisis de laboratorio clínico para pruebas y demostraciones.

**Descargar:** [sample_clinical_data.csv](./public/sample_clinical_data.csv) · [URL raw GitHub](https://raw.githubusercontent.com/AngelTroncoso/haackaton-cf/main/public/sample_clinical_data.csv)

### Columnas y rangos de referencia clínica

| Columna | Descripción | Unidad | Rango normal |
|---|---|---|---|
| `patient_id` | Identificador del paciente | — | P001–P080 |
| `age` | Edad | años | 18–85 |
| `gender` | Sexo biológico | M/F | — |
| `hemoglobin` | Hemoglobina | g/dL | 12.0–17.5 |
| `hematocrit` | Hematocrito | % | 36–52 |
| `white_blood_cells` | Leucocitos | 10³/µL | 4.5–11.0 |
| `platelets` | Plaquetas | 10³/µL | 150–400 |
| `glucose` | Glucosa en ayunas | mg/dL | 70–100 |
| `creatinine` | Creatinina sérica | mg/dL | 0.6–1.2 |
| `cholesterol` | Colesterol total | mg/dL | <200 |
| `diagnosis_group` | Grupo diagnóstico | — | Normal / Anemia / Diabetes / Renal / Mixto |

### Grupos diagnósticos

- **Normal** (~30 pacientes): todos los valores en rango de referencia
- **Anemia** (~15 pacientes): hemoglobina y hematocrito bajos
- **Diabetes** (~15 pacientes): glucosa elevada (140–280 mg/dL)
- **Renal** (~10 pacientes): creatinina elevada (2.5–4.0 mg/dL)
- **Mixto** (~10 pacientes): múltiples valores alterados
- ~12 registros contienen valores atípicos para prueba de detección de outliers

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). Uso libre para fines académicos y de investigación.
