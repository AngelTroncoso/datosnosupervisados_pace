import React, { useMemo } from 'react';
import { computeDescriptiveStats, detectOutliers, computeCorrelationMatrix } from '../utils/statistics';

function correlationColor(value) {
  const abs = Math.abs(value);
  if (abs >= 0.7) return value > 0 ? 'bg-neon-green/20 text-neon-green border-neon-green/30' : 'bg-red-500/20 text-red-400 border-red-500/30';
  if (abs >= 0.4) return value > 0 ? 'bg-neon-green/10 text-neon-green/80 border-neon-green/20' : 'bg-red-500/10 text-red-400/80 border-red-500/20';
  return 'bg-dark-card text-cyan-600 border-cyan-900/30';
}

export default function AnalyzePhase({ data, selectedColumns, onAnalysisComplete, onNext }) {
  const stats = useMemo(
    () => computeDescriptiveStats(data, selectedColumns),
    [data, selectedColumns]
  );

  const outliers = useMemo(() => {
    const result = {};
    selectedColumns.forEach((col) => {
      result[col] = detectOutliers(data, col);
    });
    return result;
  }, [data, selectedColumns]);

  const corrMatrix = useMemo(
    () => computeCorrelationMatrix(data, selectedColumns),
    [data, selectedColumns]
  );

  const totalOutliers = Object.values(outliers).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const handleNext = () => {
    onAnalysisComplete({ stats, outliers, correlations: corrMatrix });
    onNext();
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-orbitron font-bold text-neon-cyan mb-1 tracking-wider">
          ▸ PHASE: ANALYZE
        </h2>
        <p className="text-cyan-500/70 text-sm font-mono tracking-wider">
          DESCRIPTIVE STATISTICS · OUTLIER DETECTION · VARIABLE CORRELATIONS
        </p>
      </div>

      {/* Descriptive stats table */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ DESCRIPTIVE STATISTICS</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-cyan-900/50">
                <th className="px-3 py-2 text-left font-semibold text-cyan-500 tracking-wider">COLUMN</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">MEAN</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">MEDIAN</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">STD DEV</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">MIN</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">MAX</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">Q1</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">Q3</th>
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((col) => {
                const s = stats[col];
                return (
                  <tr key={col} className="border-t border-cyan-900/20 hover:bg-cyan-500/5 transition-colors">
                    <td className="px-3 py-2 font-medium text-neon-cyan">{col}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.mean.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.median.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.stdDev.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.min.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.max.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.q1.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-cyan-300">{s.q3.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outliers */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">
          ◈ OUTLIERS DETECTED (IQR METHOD)
          <span className="ml-2 border border-amber-500/50 text-amber-400 text-xs px-2 py-0.5 rounded-sm bg-amber-500/10 font-mono">
            {totalOutliers} TOTAL
          </span>
        </h3>
        {totalOutliers === 0 ? (
          <p className="text-sm text-neon-green font-mono tracking-wider">◆ NO OUTLIERS DETECTED IN SELECTED COLUMNS.</p>
        ) : (
          <div className="space-y-2">
            {selectedColumns.map((col) => {
              const outs = outliers[col];
              if (!outs || outs.length === 0) return null;
              return (
                <div key={col} className="flex flex-wrap gap-1 items-center">
                  <span className="text-xs font-mono font-medium text-cyan-400 w-28 shrink-0 tracking-wider">{col}:</span>
                  {outs.map((idx) => (
                    <span
                      key={idx}
                      className="border border-amber-500/40 text-amber-400 text-xs px-2 py-0.5 rounded-sm bg-amber-500/10 font-mono"
                    >
                      row {idx + 1}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Correlation matrix */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-1 text-sm tracking-widest">◈ CORRELATION MATRIX (PEARSON)</h3>
        <p className="text-xs text-cyan-700 mb-3 font-mono tracking-wider">
          GREEN = POSITIVE CORRELATION · RED = NEGATIVE CORRELATION · INTENSITY PROPORTIONAL TO MAGNITUDE
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse font-mono">
            <thead>
              <tr>
                <th className="p-2 border border-cyan-900/40 bg-dark-bg/60"></th>
                {selectedColumns.map((col) => (
                  <th key={col} className="p-2 border border-cyan-900/40 bg-dark-bg/60 font-semibold text-cyan-500 max-w-20 truncate tracking-wider">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((rowCol, i) => (
                <tr key={rowCol}>
                  <td className="p-2 border border-cyan-900/40 bg-dark-bg/60 font-semibold text-cyan-500 tracking-wider">
                    {rowCol}
                  </td>
                  {selectedColumns.map((_, j) => {
                    const val = corrMatrix[i][j];
                    return (
                      <td
                        key={j}
                        className={`p-2 border text-center ${correlationColor(val)}`}
                      >
                        {val.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          className="px-6 py-3 rounded-sm font-mono font-semibold text-sm bg-gradient-to-r from-cyan-500 to-electric-blue text-black hover:shadow-[0_0_15px_#00FFFF] shadow-md transition-all duration-200 tracking-widest"
        >
          CONTINUE TO CONSTRUCTION →
        </button>
      </div>
    </div>
  );
}
