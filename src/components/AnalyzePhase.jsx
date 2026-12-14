import React, { useMemo } from 'react';
import { computeDescriptiveStats, detectOutliers, computeCorrelationMatrix } from '../utils/statistics';

function correlationColor(value) {
  const abs = Math.abs(value);
  if (abs >= 0.7) return value > 0 ? 'bg-sky-500/20 text-sky-400 border-sky-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30';
  if (abs >= 0.4) return value > 0 ? 'bg-sky-500/10 text-sky-400/80 border-sky-500/20' : 'bg-red-500/10 text-red-400/80 border-red-500/20';
  return 'bg-dark-card text-sky-600 border-sky-900/30';
}

/** Inline data quality badge for a column */
function DataQualityBadges({ s }) {
  const badges = [];

  // LOW VARIANCE: near-constant column
  if (s.stdDev < 0.001) {
    badges.push(
      <span key="lowvar" className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/40 ml-1">
        LOW VARIANCE
      </span>
    );
  } else {
    const cv = Math.abs(s.mean) > 0.0001 ? s.stdDev / Math.abs(s.mean) : null;

    // Coefficient of variation badges
    if (cv !== null) {
      if (cv > 1.0) {
        badges.push(
          <span key="highvar" className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 ml-1">
            Alta variabilidad
          </span>
        );
      } else if (cv >= 0.3) {
        badges.push(
          <span key="medvar" className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-sky-500/20 text-sky-400 border border-sky-500/40 ml-1">
            MED
          </span>
        );
      } else {
        badges.push(
          <span key="lowv" className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 ml-1">
            LOW
          </span>
        );
      }

      // SKEWED: stdDev/mean > 2
      if (s.stdDev / Math.abs(s.mean) > 2) {
        badges.push(
          <span key="skewed" className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-orange-500/20 text-orange-400 border border-orange-500/40 ml-1">
            Distribución asimétrica
          </span>
        );
      }
    }
  }

  return <>{badges}</>;
}

/** Outlier ratio badge */
function OutlierBadge({ count, total }) {
  if (total === 0 || count === 0) return null;
  const pct = (count / total) * 100;
  const isHigh = pct > 5;
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold border ml-1 ${
        isHigh
          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
          : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
      }`}
    >
      Valor atípico ({pct.toFixed(1)}%)
    </span>
  );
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-semibold text-sky-400 mb-1 tracking-wider">
          ▸ FASE: ANÁLISIS
        </h2>
        <p className="text-sky-500/70 text-sm font-mono tracking-wider">
          ESTADÍSTICA DESCRIPTIVA · DETECCIÓN DE VALORES ATÍPICOS · CORRELACIONES
        </p>
      </div>

      {/* Descriptive stats table */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-1">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
          <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">ESTADÍSTICA DESCRIPTIVA</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <div className="table-scroll overflow-x-auto">
          <table className="min-w-full text-xs font-mono sticky-thead">
            <thead>
              <tr className="border-b border-sky-900/50">
                <th className="px-3 py-2 text-left font-semibold text-sky-500 tracking-wider">COLUMNA</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">MEDIA</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">MEDIANA</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">DESV. STD</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">MÍN</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">MÁX</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">Q1</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">Q3</th>
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((col, idx) => {
                const s = stats[col];
                return (
                  <tr
                    key={col}
                    className={`border-t border-sky-900/20 hover:bg-sky-500/5 transition-colors ${idx % 2 === 0 ? '' : 'even:bg-sky-500/[0.03]'}`}
                    style={idx % 2 !== 0 ? { backgroundColor: 'rgba(14,165,233,0.03)' } : {}}
                  >
                    <td className="px-3 py-2 font-medium text-sky-400 whitespace-nowrap">
                      {col}
                      <DataQualityBadges s={s} />
                    </td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.mean.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.median.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.stdDev.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.min.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.max.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.q1.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-sky-300 tabular-nums">{s.q3.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outliers */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-2">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-amber-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">
            VALORES ATÍPICOS DETECTADOS (MÉTODO IQR)
          </h3>
          <span className="ml-1 border border-amber-500/50 text-amber-400 text-xs px-2 py-0.5 rounded-sm bg-amber-500/10 font-mono">
            {totalOutliers} TOTAL
          </span>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-amber-400/40 to-transparent mb-4" />
        {totalOutliers === 0 ? (
          <p className="text-sm text-sky-400 font-mono tracking-wider">◆ NO SE DETECTARON VALORES ATÍPICOS EN LAS COLUMNAS SELECCIONADAS.</p>
        ) : (
          <div className="space-y-2">
            {selectedColumns.map((col) => {
              const outs = outliers[col];
              return (
                <div key={col} className="flex flex-wrap gap-1 items-center">
                  <span className="text-xs font-mono font-medium text-sky-400 w-28 shrink-0 tracking-wider">
                    {col}:
                    <OutlierBadge count={outs ? outs.length : 0} total={data.length} />
                  </span>
                  {outs && outs.length > 0 ? (
                    outs.map((idx) => (
                      <span
                        key={idx}
                        className="border border-amber-500/40 text-amber-400 text-xs px-2 py-0.5 rounded-sm bg-amber-500/10 font-mono"
                      >
                        fila {idx + 1}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-sky-400 font-mono">ninguno</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Correlation matrix */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-3">
        <div className="flex items-center gap-2 mb-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
          </svg>
          <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">MATRIZ DE CORRELACIÓN (PEARSON)</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-3" />
        <p className="text-xs text-sky-700 mb-3 font-mono tracking-wider">
          AZUL = POSITIVO · ROJO = NEGATIVO · <span className="text-amber-400">ÁMBAR = CORRELACIÓN REDUNDANTE (|r| ≥ 0.9)</span>
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse font-mono">
            <thead>
              <tr>
                <th className="p-2 border border-sky-900/40 bg-dark-bg/60"></th>
                {selectedColumns.map((col) => (
                  <th key={col} className="p-2 border border-sky-900/40 bg-dark-bg/60 font-semibold text-sky-500 max-w-20 truncate tracking-wider">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((rowCol, i) => (
                <tr key={rowCol}>
                  <td className="p-2 border border-sky-900/40 bg-dark-bg/60 font-semibold text-sky-500 tracking-wider">
                    {rowCol}
                  </td>
                  {selectedColumns.map((_, j) => {
                    const val = corrMatrix[i][j];
                    const isRedundant = i !== j && Math.abs(val) >= 0.9;
                    const baseCls = correlationColor(val);
                    return (
                      <td
                        key={j}
                        className={`p-2 border text-center ${isRedundant ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : baseCls}`}
                        title={isRedundant ? `Correlación redundante: |r| = ${Math.abs(val).toFixed(2)} ≥ 0.9 — posible colinealidad` : undefined}
                      >
                        {val.toFixed(2)}
                        {isRedundant && (
                          <div className="text-[9px] text-amber-400 mt-0.5 tracking-wide">Correlación redundante</div>
                        )}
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
        <button onClick={handleNext} className="btn-primary transition-all duration-200">
          CONTINUAR A CONSTRUCCIÓN →
        </button>
      </div>
    </div>
  );
}
