import React from 'react';
import { exportToPDF, exportToTXT } from '../utils/exportReport';

function StatCard({ icon, label, value, valueClass }) {
  return (
    <div className="glass-card glass-card-hover rounded-sm p-4 shadow-card flex items-center gap-4">
      <div className="text-neon-cyan text-2xl select-none">{icon}</div>
      <div>
        <p className="text-xs font-mono text-cyan-600 tracking-widest">{label}</p>
        <p className={`text-xl font-orbitron font-bold tabular-nums ${valueClass || 'text-neon-cyan'}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ExecutePhase({ data, selectedColumns, objective, analysisResults, onReset }) {
  const { stats, outliers, correlations, clusters, centroids, k } = analysisResults || {};

  const totalOutliers = outliers
    ? Object.values(outliers).reduce((sum, arr) => sum + (arr ? arr.length : 0), 0)
    : 0;

  const topCorrelations = [];
  if (correlations && selectedColumns) {
    selectedColumns.forEach((col, i) => {
      selectedColumns.forEach((col2, j) => {
        if (j > i) {
          const val = correlations[i][j];
          if (Math.abs(val) >= 0.5) {
            topCorrelations.push({ pair: `${col} & ${col2}`, value: val });
          }
        }
      });
    });
    topCorrelations.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  }

  // Cluster imbalance insight
  const hasClusterImbalance = (() => {
    if (!centroids || !clusters || !k || !data || data.length === 0) return false;
    for (let i = 0; i < k; i++) {
      const count = clusters.filter((c) => c === i).length;
      if (count / data.length > 0.6) return true;
    }
    return false;
  })();

  // Insights
  const insights = [];
  if (totalOutliers > (data?.length || 0) * 0.1) {
    insights.push({ type: 'warn', text: `HIGH OUTLIER RATIO (>10%) — data cleaning recommended` });
  }
  if (topCorrelations.length > 0) {
    insights.push({ type: 'warn', text: `CORRELATED VARIABLES DETECTED — consider dimensionality reduction` });
  }
  if (hasClusterImbalance) {
    insights.push({ type: 'warn', text: `CLUSTER IMBALANCE — review K parameter` });
  }
  if (insights.length === 0) {
    insights.push({ type: 'ok', text: `✓ No critical data quality issues detected` });
  }

  const handleExportPDF = () => {
    exportToPDF({
      objective,
      columns: selectedColumns,
      stats,
      outliers,
      correlations,
      clusters,
      centroids,
    });
  };

  const handleExportTXT = () => {
    const text = exportToTXT({
      objective,
      columns: selectedColumns,
      stats,
      outliers,
      correlations,
      clusters,
      centroids,
    });
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte-pace.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-orbitron font-bold text-neon-cyan mb-1 tracking-wider">
          ▸ PHASE: EXECUTE
        </h2>
        <p className="text-cyan-500/70 text-sm font-mono tracking-wider">
          FULL ANALYSIS SUMMARY · RECOMMENDATIONS · GOOGLE PACE METHODOLOGY
        </p>
      </div>

      {/* ── DATA QUALITY DASHBOARD ── */}
      <div className="glass-card rounded-sm p-5 shadow-card animate-fade-in stagger-1">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-neon-cyan">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <h3 className="font-mono font-semibold text-cyan-400 text-sm tracking-widest">DATA QUALITY DASHBOARD</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-neon-cyan/40 to-transparent mb-4" />

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard
            icon="◈"
            label="RECORDS"
            value={(data?.length || 0).toLocaleString()}
            valueClass="text-neon-cyan"
          />
          <StatCard
            icon="▦"
            label="COLUMNS ANALYZED"
            value={selectedColumns?.length || 0}
            valueClass="text-cyan-300"
          />
          <StatCard
            icon="◉"
            label="CLUSTERS FOUND"
            value={k || (centroids ? centroids.length : 0)}
            valueClass="text-electric-blue"
          />
          <StatCard
            icon="⚠"
            label="OUTLIERS DETECTED"
            value={totalOutliers}
            valueClass={totalOutliers > 0 ? 'text-amber-400' : 'text-neon-green'}
          />
        </div>

        {/* Insights panel */}
        <div className="border border-cyan-900/40 rounded-sm p-3 bg-dark-bg/60">
          <p className="text-xs font-mono text-cyan-600 tracking-widest mb-2">INSIGHTS</p>
          <div className="space-y-1.5">
            {insights.map((ins, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 text-xs font-mono px-2 py-1 rounded-sm border ${
                  ins.type === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    : 'border-neon-green/30 bg-neon-green/5 text-neon-green'
                }`}
              >
                <span>{ins.type === 'warn' ? '⚠' : '◆'}</span>
                <span>{ins.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Plan summary */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-neon-cyan shadow-card animate-fade-in stagger-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-neon-cyan/60 text-neon-cyan text-xs font-orbitron font-bold px-2 py-1 rounded-sm glow-cyan-sm">P</span>
          <h3 className="font-orbitron font-semibold text-neon-cyan tracking-wider text-sm">PLAN — OBJECTIVE</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-neon-cyan/40 to-transparent mb-3" />
        <p className="text-cyan-200 text-sm font-mono">{objective || 'NOT SPECIFIED'}</p>
        <div className="mt-2 flex gap-4 text-xs text-cyan-500 font-mono tracking-wider">
          <span>◈ {data?.length || 0} RECORDS LOADED</span>
          <span>◈ {selectedColumns?.length || 0} COLUMNS ANALYZED</span>
        </div>
      </div>

      {/* Analyze summary */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-neon-green shadow-card animate-fade-in stagger-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-neon-green/60 text-neon-green text-xs font-orbitron font-bold px-2 py-1 rounded-sm glow-green">A</span>
          <h3 className="font-orbitron font-semibold text-neon-green tracking-wider text-sm">ANALYZE — STATISTICAL FINDINGS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-neon-green/40 to-transparent mb-3" />
        <div className="space-y-1 text-sm text-cyan-300 font-mono">
          <p>
            ▸ ANALYZED VARIABLES:{' '}
            <span className="font-medium text-neon-green">{selectedColumns?.join(', ')}</span>
          </p>
          <p>
            ▸ OUTLIERS DETECTED:{' '}
            <span className={`font-medium ${totalOutliers > 0 ? 'text-amber-400' : 'text-neon-green'}`}>
              {totalOutliers} {totalOutliers === 0 ? '(NONE)' : 'ATYPICAL VALUES'}
            </span>
          </p>
          {topCorrelations.length > 0 ? (
            <div>
              <p>▸ NOTABLE CORRELATIONS (|r| ≥ 0.5):</p>
              {topCorrelations.slice(0, 3).map((tc, i) => (
                <p key={i} className="ml-4 text-xs">
                  — {tc.pair}:{' '}
                  <span className={tc.value > 0 ? 'text-neon-green font-medium' : 'text-red-400 font-medium'}>
                    r = {tc.value.toFixed(2)}
                  </span>
                </p>
              ))}
            </div>
          ) : (
            <p>▸ NO STRONG CORRELATIONS FOUND (|r| ≥ 0.5).</p>
          )}
        </div>
      </div>

      {/* Construct summary */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-electric-blue shadow-card animate-fade-in stagger-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-electric-blue/60 text-electric-blue text-xs font-orbitron font-bold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #0080FF60' }}>C</span>
          <h3 className="font-orbitron font-semibold text-electric-blue tracking-wider text-sm">CONSTRUCT — CLUSTERS FOUND</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-electric-blue/40 to-transparent mb-3" />
        {centroids && centroids.length > 0 ? (
          <div className="space-y-2 text-sm text-cyan-300 font-mono">
            <p>
              ▸ K-MEANS WITH K = <span className="font-medium text-electric-blue">{k || centroids.length}</span> CLUSTERS
            </p>
            {centroids.map((centroid, i) => {
              const size = clusters ? clusters.filter((c) => c === i).length : 0;
              const centroidStr = Object.entries(centroid)
                .slice(0, 3)
                .map(([col, v]) => `${col}: ${v.toFixed(1)}`)
                .join(' | ');
              return (
                <p key={i} className="text-xs ml-2 text-cyan-400">
                  — CLUSTER {i + 1} ({size} pts): {centroidStr}
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-cyan-500 text-sm font-mono">CLUSTERING NOT YET EXECUTED.</p>
        )}
      </div>

      {/* Execute recommendations */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-amber-500 shadow-card animate-fade-in stagger-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-amber-500/60 text-amber-400 text-xs font-orbitron font-bold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #F59E0B60' }}>E</span>
          <h3 className="font-orbitron font-semibold text-amber-400 tracking-wider text-sm">EXECUTE — RECOMMENDATIONS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-amber-400/40 to-transparent mb-3" />
        <ul className="space-y-2 text-sm text-cyan-300 font-mono">
          {centroids && centroids.length > 0 && (
            <li>
              ▸ <span className="font-medium text-amber-400">{centroids.length} DISTINCT SEGMENTS</span> IDENTIFIED.
              CONSIDER DIFFERENTIATED STRATEGIES FOR EACH GROUP.
            </li>
          )}
          {totalOutliers > 0 && (
            <li>
              ▸{' '}
              <span className="font-medium text-amber-400">{totalOutliers} ATYPICAL VALUES</span> DETECTED.
              REVIEW IF THEY CORRESPOND TO DATA ENTRY ERRORS OR SPECIAL CASES.
            </li>
          )}
          {topCorrelations.length > 0 && (
            <li>
              ▸ HIGHLY CORRELATED VARIABLES MAY INDICATE REDUNDANCY. CONSIDER USING ONLY
              THE MOST RELEVANT FOR FUTURE PREDICTIVE MODELS.
            </li>
          )}
          <li>
            ▸ VALIDATE CLUSTERS WITH DOMAIN EXPERTS BEFORE MAKING STRATEGIC DECISIONS
            BASED ON THESE SEGMENTS.
          </li>
          <li>
            ▸ COLLECT ADDITIONAL DATA PERIODICALLY TO DETECT CHANGES IN BEHAVIORAL
            PATTERNS OVER TIME.
          </li>
        </ul>
      </div>

      {/* Action buttons */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card">
        <h3 className="font-mono font-semibold text-cyan-400 mb-4 text-sm tracking-widest">◈ EXPORT REPORT</h3>
        <div className="w-full h-px bg-gradient-to-r from-neon-cyan/40 to-transparent mb-4" />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportPDF}
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)' }}
          >
            ◈ EXPORT PDF
          </button>
          <button onClick={handleExportTXT} className="btn-secondary">
            ◈ EXPORT TXT
          </button>
          <button onClick={onReset} className="btn-secondary ml-auto">
            ◈ START NEW ANALYSIS
          </button>
        </div>
      </div>
    </div>
  );
}
