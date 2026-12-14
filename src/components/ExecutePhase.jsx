import React from 'react';
import { exportToPDF, exportToTXT } from '../utils/exportReport';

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
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-orbitron font-bold text-neon-cyan mb-1 tracking-wider">
          ▸ PHASE: EXECUTE
        </h2>
        <p className="text-cyan-500/70 text-sm font-mono tracking-wider">
          FULL ANALYSIS SUMMARY · RECOMMENDATIONS · GOOGLE PACE METHODOLOGY
        </p>
      </div>

      {/* Plan summary */}
      <div className="glass-card rounded-sm p-5 border-l-2 border-neon-cyan">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-neon-cyan/60 text-neon-cyan text-xs font-orbitron font-bold px-2 py-1 rounded-sm glow-cyan-sm">P</span>
          <h3 className="font-orbitron font-semibold text-neon-cyan tracking-wider text-sm">PLAN — OBJECTIVE</h3>
        </div>
        <p className="text-cyan-200 text-sm font-mono">{objective || 'NOT SPECIFIED'}</p>
        <div className="mt-2 flex gap-4 text-xs text-cyan-500 font-mono tracking-wider">
          <span>◈ {data?.length || 0} RECORDS LOADED</span>
          <span>◈ {selectedColumns?.length || 0} COLUMNS ANALYZED</span>
        </div>
      </div>

      {/* Analyze summary */}
      <div className="glass-card rounded-sm p-5 border-l-2 border-neon-green">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-neon-green/60 text-neon-green text-xs font-orbitron font-bold px-2 py-1 rounded-sm glow-green">A</span>
          <h3 className="font-orbitron font-semibold text-neon-green tracking-wider text-sm">ANALYZE — STATISTICAL FINDINGS</h3>
        </div>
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
      <div className="glass-card rounded-sm p-5 border-l-2 border-electric-blue">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-electric-blue/60 text-electric-blue text-xs font-orbitron font-bold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #0080FF60' }}>C</span>
          <h3 className="font-orbitron font-semibold text-electric-blue tracking-wider text-sm">CONSTRUCT — CLUSTERS FOUND</h3>
        </div>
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
      <div className="glass-card rounded-sm p-5 border-l-2 border-amber-500">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-amber-500/60 text-amber-400 text-xs font-orbitron font-bold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #F59E0B60' }}>E</span>
          <h3 className="font-orbitron font-semibold text-amber-400 tracking-wider text-sm">EXECUTE — RECOMMENDATIONS</h3>
        </div>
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
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-4 text-sm tracking-widest">◈ EXPORT REPORT</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-5 py-2.5 rounded-sm font-mono font-semibold text-sm hover:shadow-[0_0_12px_#EF4444] shadow transition-all duration-200 tracking-widest"
          >
            ◈ EXPORT PDF
          </button>
          <button
            onClick={handleExportTXT}
            className="flex items-center gap-2 bg-dark-card border border-cyan-500/40 text-cyan-400 px-5 py-2.5 rounded-sm font-mono font-semibold text-sm hover:border-neon-cyan hover:shadow-[0_0_10px_#00FFFF30] transition-all duration-200 tracking-widest"
          >
            ◈ EXPORT TXT
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-2 border border-cyan-500/30 text-cyan-500 px-5 py-2.5 rounded-sm font-mono font-semibold text-sm hover:border-neon-cyan hover:text-neon-cyan hover:shadow-[0_0_10px_#00FFFF30] transition-all duration-200 ml-auto tracking-widest"
          >
            ◈ START NEW ANALYSIS
          </button>
        </div>
      </div>
    </div>
  );
}
