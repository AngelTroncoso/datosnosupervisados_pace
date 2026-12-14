# ClinPACE — Plataforma de Análisis Clínico

> Plataforma web de análisis estadístico clínico basada en la metodología PACE.

[Screenshot del dashboard]

## Stack
- React 18 + Tailwind CSS + Recharts
- Desplegado en Vercel desde GitHub

## Uso rápido
1. Clonar el repositorio: `git clone https://github.com/AngelTroncoso/haackaton-cf.git`
2. Instalar dependencias: `npm install`
3. Iniciar en modo desarrollo: `npm start`
4. Cargar el CSV de prueba desde `public/sample_clinical_data.csv`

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

## Metodología PACE

| Fase | Nombre | Descripción |
|---|---|---|
| P | Plan | Configuración del estudio y selección de variables |
| A | Analyze | Análisis estadístico descriptivo y detección de outliers |
| C | Construct | Modelado, clustering y reducción de dimensionalidad |
| E | Execute | Resultados, visualizaciones e informe final |

## Licencia
MIT
