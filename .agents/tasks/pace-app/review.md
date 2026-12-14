# React PACE Data Analysis app for AWS Amplify

This project scaffolds a complete React application for unsupervised data analysis using the Google PACE methodology, intended for static deployment on AWS Amplify. It covers file ingestion (CSV/XLSX), descriptive statistics, IQR outlier detection, Pearson correlation, K-Means++ clustering, and PDF/TXT report export — all in the browser with no backend. Terraform files provision the Amplify app and branch through the AWS provider. Two commits are recorded: the initial build and a follow-up fixing six issues flagged in a prior review. Both commit messages record `npm run build (CI=false) — Compiled successfully`.

Watch for: **the `id`-column exclusion fix was applied only to `parseFile.js` but the sample-data code path in `App.jsx` bypasses that function entirely** (confirmed); the GitHub Actions workflow fires on `main` while the repo's only branch is `master`, so CI never triggers (confirmed); and `*.tfvars` is absent from `.gitignore` despite the README instructing users to store a GitHub token there (confirmed).

**Verdict**: NEEDS_CHANGES

---

## High-level view

All 22 required files are present and accounted for. Every PACE phase has a dedicated component; navigation between phases is gated (a later phase is only accessible after the user has advanced past it). The build directory exists locally but is correctly gitignored. The app is fully self-contained: all analysis runs client-side, and sample data ships in `public/`.

The `id`-exclusion fix introduced in the second commit targets `parseFile.js::extractNumericColumns`, which is called only when a user uploads their own file. The sample-data loader in `App.jsx` reimplements column detection inline and does not apply the same exclusion, so clicking "Use sample data" feeds the sequential `id` column (1–50) into statistics, the correlation matrix, and K-Means clustering. This contradicts the stated intent of finding 6 and produces meaningless results for the out-of-the-box demo path.

The GitHub Actions workflow and the Terraform variable default both reference branch `main`. The local repository's only branch is `master`. Every push to `master` silently skips CI; a first-time `terraform apply` will attach the Amplify auto-build trigger to a branch that does not exist.

`terraform.tfvars` is the README's recommended way to pass the `github_token` secret, but the `.gitignore` does not exclude `*.tfvars` or `terraform.tfvars`. A user following the README can commit their PAT to version control without any warning from git.

---

<details>
<summary>Issues (3)</summary>

1. **Sample-data path skips `id` exclusion** — `App.jsx::handleUseSampleData` reimplements numeric column detection without the `key.trim().toLowerCase() === 'id'` guard added to `parseFile.js`. The `id` column (integers 1–50) enters analysis and clustering when using the built-in sample data. Apply the same filter or refactor `handleUseSampleData` to call `parseFile`'s `extractNumericColumns` directly.

2. **Branch mismatch: `master` repo, `main` in CI and Terraform** — `deploy.yml` triggers on `main`; `variables.tf` defaults `branch` to `main`; the repo only has `master`. CI never runs on actual commits. Rename the branch to `main` (`git branch -m master main`) or update `deploy.yml` and `variables.tf` to match `master`.

3. **`*.tfvars` not gitignored** — The `.gitignore` excludes `.terraform/`, `*.tfstate`, and `.terraform.lock.hcl`, but not `*.tfvars` or `terraform.tfvars`. The README's Terraform deployment guide tells users to create `infra/terraform.tfvars` containing a GitHub PAT. Without the gitignore entry, `git add .` will stage the file and silently commit the token. Add `*.tfvars` to `.gitignore`.

</details>

---

<details>
<summary>Details</summary>

### Sample-data path bypasses the `id`-exclusion fix

`App.jsx`'s `handleUseSampleData` fetches `public/sample-data.csv`, parses it with PapaParse, then filters columns inline:

```js
const numericCols = allKeys.filter((key) => {
  const sample = parsed.slice(0, 20);
  const numCount = sample.filter(
    (row) => row[key] !== null && row[key] !== undefined && !isNaN(Number(row[key]))
  ).length;
  return numCount >= sample.length * 0.8;
});
```

There is no `id` check here. `sample-data.csv` has columns `id, age, income, spending_score, education_years, satisfaction`. The `id` column contains integers 1–50 and passes the 80% numeric threshold, so it is included in `numericCols` and forwarded to `setColumns` and `setSelectedColumns`. From there it flows into every downstream computation: descriptive stats, outlier detection, the Pearson matrix, and K-Means clustering. The correlation between `id` and any real variable is a spurious artifact of row order, and the K-Means centroid for `id` is meaningless. Finding 6 from the prior review was meant to remove this column but was only fixed in the file-upload path.

The fix is to either call `extractNumericColumns` from `parseFile.js` (making it an exported utility) or duplicate the guard in the inline filter.

### CI workflow and Terraform default target a non-existent branch

`deploy.yml` fires on `push` and `pull_request` to `main`. `variables.tf` sets `branch = "main"` as the default. The repository's only branch is `master` (confirmed with `git branch`). The practical consequences are: pushes to `master` produce no CI feedback, and running `terraform apply` with defaults creates an Amplify branch resource pointing at `main`, which Amplify's auto-build trigger will never fire against because that branch doesn't exist.

### Secret token at risk of accidental commit

The `.gitignore` Terraform section covers `.terraform/`, `*.tfstate`, `*.tfstate.backup`, and `.terraform.lock.hcl`. It does not cover `terraform.tfvars`. The README recommends creating `infra/terraform.tfvars` containing `github_token = "ghp_xxxx"`. Without a `*.tfvars` exclusion, running `git add .` from the project root stages the file. The README's security note warns against passing the token on the command line to avoid shell history exposure, but the more likely leak vector is committing the tfvars file — which the note does not address.

</details>

---

<details>
<summary>File map</summary>

| File | Change |
|---|---|
| `src/App.jsx` | Root state: data, columns, phase, analysis results; sample-data loader (bypass gap noted above) |
| `src/components/PaceNav.jsx` | Phase progress bar; forward-only navigation gating |
| `src/components/PlanPhase.jsx` | Objective textarea, file upload, column selector, continue gate |
| `src/components/AnalyzePhase.jsx` | Descriptive stats table, IQR outlier badges, Pearson correlation matrix |
| `src/components/ConstructPhase.jsx` | K selector, scatter/bar charts via Recharts, correlation heatmap, centroid table |
| `src/components/ExecutePhase.jsx` | PACE summary cards, top correlations, PDF/TXT export buttons, reset |
| `src/components/FileUpload.jsx` | Drag-and-drop upload; delegates to `parseFile.js` |
| `src/utils/parseFile.js` | CSV (PapaParse) + XLSX (SheetJS) parsing; `id`-column exclusion in `extractNumericColumns` |
| `src/utils/statistics.js` | Descriptive stats, IQR outlier detection, joint-mask Pearson correlation |
| `src/utils/clustering.js` | K-Means with K-Means++ seeded LCG init, min-max normalization, centroid denormalization |
| `src/utils/exportReport.js` | jsPDF report export; TXT export via Blob URL; `generateRecommendations` |
| `.github/workflows/deploy.yml` | CI: `npm ci` + `npm run build` with `CI: false`; triggers on `main` |
| `infra/providers.tf` | AWS provider `~> 5.0`, Terraform `>= 1.3` |
| `infra/variables.tf` | `app_name`, `github_repo`, `github_token` (sensitive), `branch`, `aws_region` |
| `infra/main.tf` | `aws_amplify_app` with CRA build spec and SPA rewrite; `aws_amplify_branch` |
| `infra/outputs.tf` | App ID and default domain outputs |
| `public/sample-data.csv` | 50-row synthetic customer dataset (id, age, income, spending_score, education_years, satisfaction) |
| `public/index.html` | CRA default HTML shell |
| `.gitignore` | Excludes `node_modules/`, `build/`, `.env*`, Terraform state; missing `*.tfvars` |
| `package.json` | CRA 5 + React 18 + Tailwind + Recharts + PapaParse + SheetJS + jsPDF + simple-statistics |
| `tailwind.config.js` | Content paths covering `src/**/*.{js,jsx,ts,tsx}` |
| `postcss.config.js` | tailwindcss + autoprefixer |
| `src/index.js` | ReactDOM root mount with StrictMode |
| `src/index.css` | Tailwind directives only |
| `README.md` | Local setup, app usage, Terraform deployment with security note, winget install instructions |

Full diff: `git diff HEAD~1` or `git show 4c6d99a`

</details>
