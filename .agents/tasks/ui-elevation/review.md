# UI elevation to Google L6+ quality with inline data insights

This change upgrades the PACE Data Analysis React app from a functional but visually spare interface to a coherent, polished design system. Every component is touched: the layout shifts to `max-w-7xl` with responsive padding, the header gains a phase progress bar and a pulsing status indicator, the nav becomes icon-based with hover tooltips, cards get multi-layer shadows and stagger-fade entry animations, and all action buttons are unified under two CSS classes. On the data side, inline quality signals are computed from the props that already arrive at each phase: variance badges and outlier ratios in Analyze, a cluster imbalance callout in Construct, and a four-stat dashboard with auto-generated alert text in Execute.

The commit message reports a successful `CI=false npm run build` with no warnings, and no package.json changes are present — the entire change is Tailwind extensions plus pure CSS. No prop or state signatures were altered.

**Watch for:** The SKEWED badge fires whenever `stdDev / |mean| > 2`, which is always a subset of `cv > 1.0` — so SKEWED and HIGH VAR will always appear together, making SKEWED redundant information (confirmed). The `btn-primary` disabled state in PlanPhase uses an inline `style` override instead of the `:disabled` CSS rule that already exists in `index.css`, meaning the two code paths diverge (confirmed). The `PhaseProgressBar` in the header and `PaceNav` both render independent progress representations keyed to `currentPhase` with no shared source of truth beyond the prop — a cosmetic duplication, not a bug.

**Verdict**: APPROVED

---

## High-level view

Layout and spacing are consistent across all four phase containers, which now share `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. The header logo, pulsing status dot, and `PhaseProgressBar` component all meet the brief. `PaceNav` delivers SVG icons, step numbers, gradient connector lines, tooltip overlays, and mobile-collapsed labels. All criteria 1–4 and 9–10 are structurally satisfied.

The button system is fully unified: `btn-primary` and `btn-secondary` classes in `index.css` carry hover, active, and disabled states, and every action button in every phase component now uses them. The one exception is a PlanPhase disabled-state override that applies `opacity: 0.4` via inline `style` instead of relying on the already-present `btn-primary:disabled` rule, so the disabled appearance is correct but the mechanism diverges from the system.

The data quality badges are computed inline from the same `stats` object the table already renders, with no new props or state. The SKEWED badge threshold (`stdDev / |mean| > 2`) is always satisfied when `cv > 1.0` is also true, so the two badges will co-appear on every high-variance column rather than conveying distinct signals.

The ExecutePhase dashboard derives its insights from `analysisResults` already passed as a prop: `totalOutliers`, `topCorrelations`, and a cluster imbalance check that mirrors the identical check in `ConstructPhase`. The duplicate threshold logic (>60%) is a maintenance surface — if the threshold ever changes it must be updated in two places — but it is not a bug.

---

<details>
<summary>Issues (3)</summary>

1. **SKEWED badge is redundant with HIGH VAR** — `stdDev / |mean| > 2` is a strict subset of `cv > 1.0`, so the two badges always appear together. Either raise the SKEWED threshold to something above 2 (e.g., 3–4), or redefine it using an independent metric (actual skewness coefficient) to make it carry distinct information.

2. **btn-primary disabled override diverges from CSS system** — PlanPhase applies the disabled visual via `style={!canContinue ? { opacity: 0.4, cursor: 'not-allowed', ... } : {}}` instead of relying on the `btn-primary:disabled` rule in `index.css`. The `:disabled` rule exists and handles this correctly; the inline override is a redundant path that could drift. Remove the inline style and let the CSS rule handle it.

3. **Cluster imbalance threshold duplicated** — The >60% check appears independently in `ConstructPhase` (`clusterImbalance` useMemo) and `ExecutePhase` (`hasClusterImbalance` IIFE). Extract it to a shared utility or constant so a future threshold change doesn't require two edits.

</details>

---

<details>
<summary>Details</summary>

### SKEWED badge always co-fires with HIGH VAR

`DataQualityBadges` in `AnalyzePhase` computes the CV as `stdDev / |mean|`. The HIGH VAR badge fires when `cv > 1.0`. The SKEWED badge fires when `stdDev / |mean| > 2`. Because the SKEWED condition uses the same ratio and a higher threshold, every SKEWED column is also HIGH VAR by definition — the two will always appear side by side. A column cannot be SKEWED without also being HIGH VAR under this implementation.

If SKEWED is meant to indicate distributional asymmetry (as the name implies), it should use a third moment statistic, not a CV threshold. The current implementation labels high-CV columns as "skewed" even when they are uniformly distributed with a small mean, which is a semantic mismatch. This is a **confirmed** issue traceable to lines 47–53 of the new `DataQualityBadges` function.

### btn-primary disabled state: inline style vs. CSS rule

`index.css` already declares:

```css
.btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }
```

PlanPhase's "CONTINUE TO ANALYSIS" button is `disabled={!canContinue}`, which would trigger that rule automatically. However the diff also adds `style={!canContinue ? { opacity: 0.4, cursor: 'not-allowed', transform: 'none', boxShadow: 'none' } : {}}` as an inline override. The visual result is identical, but the inline style takes precedence over the CSS class and the two will diverge if the CSS rule is ever updated. **Confirmed** at PlanPhase.jsx lines 136–138.

### Cluster imbalance check duplicated across phases

`ConstructPhase` computes the imbalance via a `useMemo` over `clusterStats` (which tracks `size` per cluster). `ExecutePhase` recomputes it via an IIFE iterating directly over the `clusters` array from `analysisResults`. Both use the same 60% threshold but different input shapes. This is a **confirmed** duplication that is harmless today but is a maintenance hazard.


</details>

---

<details>
<summary>Files changed</summary>

| File | What changed |
|---|---|
| `src/App.jsx` | `PhaseProgressBar` component added; header restructured with logo separation, status dot, and progress bar; `max-w-7xl` layout; `key` prop added to each phase container |
| `src/components/PaceNav.jsx` | SVG icons per phase, step number labels, gradient connector lines, hover tooltip overlay, mobile label hiding, `CheckIcon` component |
| `src/components/FileUpload.jsx` | Grid-pattern background, `UploadIcon` SVG, skeleton shimmer loader during processing, animated `CheckmarkIcon` on success, `estimateSize` helper, `btn-primary` button |
| `src/components/PlanPhase.jsx` | `max-w-7xl` layout, card headers with icons and gradient dividers, `glass-card-hover`/`shadow-card`/stagger classes, responsive column grid, `btn-primary`/`btn-secondary` buttons |
| `src/components/AnalyzePhase.jsx` | `DataQualityBadges` and `OutlierBadge` inline components, sticky+scrollable table, alternating row tints, `tabular-nums`, amber redundancy highlight in correlation matrix |
| `src/components/ConstructPhase.jsx` | `CHART_TOOLTIP_STYLE`/`CHART_LEGEND_STYLE` constants, `animationDuration`/`animationBegin` on Scatter, `isAnimationActive` on Bar, `CartesianGrid` opacity 0.1, cluster imbalance callout, inline chart header icons |
| `src/components/ExecutePhase.jsx` | `StatCard` component, four-stat DATA QUALITY DASHBOARD, auto-generated insights panel (outlier ratio, correlation, cluster imbalance), `glass-card-hover`/stagger on all summary cards, `btn-primary`/`btn-secondary` export buttons |
| `src/index.css` | `slideUp`, `checkPop`, `shimmer`, `bounce-upload` keyframes; `.skeleton`, `.glass-card-hover`, `.grid-pattern`, `.stagger-1`–`.stagger-5`, `.btn-primary`, `.btn-secondary`, `.sticky-thead`, `.table-scroll`, `.phase-progress-bar` |
| `tailwind.config.js` | `boxShadow` tokens (`neon-cyan`, `neon-cyan-lg`, `card`, `card-hover`); `animation` tokens (`check-pop`, `slide-up`) |

Full diff: `git -C "c:\Users\angel\OneDrive\Escritorio\amplify\.worktrees\ui-elevation" diff main...HEAD`

</details>
