import React, { useMemo } from 'react';
import { exportToPDF, exportToTXT } from '../utils/exportReport';
import { interpretClusters } from '../utils/clustering';

function StatCard({ icon, label, value, valueClass }) {
  return (
    <div className="glass-card glass-card-hover rounded-sm p-4 shadow-card flex items-center gap-4">
      <div className="text-sky-400 text-2xl select-none">{icon}</div>
      <div>
        <p className="text-xs font-mono text-sky-600 tracking-widest">{label}</p>
        <p className={`text-xl font-semibold tabular-nums ${valueClass || 'text-sky-400'}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ExecutePhase({ data, selectedColumns, objective, analysisResults, onReset }) {
  const { stats, outliers, correlations, clusters, centroids, k } = analysisResults || {};

  const interpretations = useMemo(() => {
    if (!analysisResults?.clusters || !data?.length || !selectedColumns?.length) return [];
    return interpretClusters(data, selectedColumns, analysisResults.clusters);
  }, [data, selectedColumns, analysisResults]);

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
    insights.push({ type: 'warn', text: `RATIO DE VALORES ATÍPICOS ELEVADO (>10%) — se recomienda limpieza de datos` });
  }
  if (topCorrelations.length > 0) {
    insights.push({ type: 'warn', text: `VARIABLES CORRELACIONADAS DETECTADAS — considere reducción de dimensionalidad` });
  }
  if (hasClusterImbalance) {
    insights.push({ type: 'warn', text: `DESBALANCE DE CLUSTERS — revise el parámetro K` });
  }
  if (insights.length === 0) {
    insights.push({ type: 'ok', text: `✓ No se detectaron problemas críticos de calidad de datos` });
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
      interpretations,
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
    a.download = 'reporte-clinpace.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      {/* Results header image */}
      <div className="relative rounded-xl overflow-hidden mb-6" style={{ height: '120px' }}>
        <img
          src="https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&q=80"
          alt="Pantalla de resultados de análisis de laboratorio"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(10,15,30,0.88), rgba(2,132,199,0.5))' }} />
        <div className="relative z-10 flex items-center h-full px-6">
          <div>
            <h3 className="text-white font-semibold text-lg">Resultados e Informe Clínico</h3>
            <p className="text-sky-300 text-sm">Resultados del análisis estadístico PACE</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-sky-400 mb-1 tracking-wider">
          ▸ FASE: EJECUCIÓN
        </h2>
        <p className="text-sky-500/70 text-sm font-mono tracking-wider">
          RESUMEN DEL ANÁLISIS · RECOMENDACIONES · METODOLOGÍA PACE
        </p>
      </div>

      {/* ── DATA QUALITY DASHBOARD ── */}
      <div className="glass-card rounded-sm p-5 shadow-card animate-fade-in stagger-1">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">PANEL DE CALIDAD DE DATOS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard
            icon="◈"
            label="REGISTROS"
            value={(data?.length || 0).toLocaleString()}
            valueClass="text-sky-400"
          />
          <StatCard
            icon="▦"
            label="COLUMNAS ANALIZADAS"
            value={selectedColumns?.length || 0}
            valueClass="text-sky-300"
          />
          <StatCard
            icon="◉"
            label="CLUSTERS ENCONTRADOS"
            value={k || (centroids ? centroids.length : 0)}
            valueClass="text-sky-500"
          />
          <StatCard
            icon="⚠"
            label="VALORES ATÍPICOS"
            value={totalOutliers}
            valueClass={totalOutliers > 0 ? 'text-amber-400' : 'text-sky-400'}
          />
        </div>

        {/* Insights panel */}
        <div className="border border-sky-900/40 rounded-sm p-3 bg-dark-bg/60">
          <p className="text-xs font-mono text-sky-600 tracking-widest mb-2">HALLAZGOS</p>
          <div className="space-y-1.5">
            {insights.map((ins, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 text-xs font-mono px-2 py-1 rounded-sm border ${
                  ins.type === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    : 'border-sky-500/30 bg-sky-500/5 text-sky-400'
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
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-sky-500 shadow-card animate-fade-in stagger-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-sky-500/60 text-sky-400 text-xs font-semibold px-2 py-1 rounded-sm glow-cyan-sm">P</span>
          <h3 className="font-semibold text-sky-400 tracking-wider text-sm">PLAN — OBJETIVO</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-3" />
        <p className="text-sky-200 text-sm font-mono">{objective || 'NO ESPECIFICADO'}</p>
        <div className="mt-2 flex gap-4 text-xs text-sky-500 font-mono tracking-wider">
          <span>◈ {data?.length || 0} REGISTROS CARGADOS</span>
          <span>◈ {selectedColumns?.length || 0} COLUMNAS ANALIZADAS</span>
        </div>
      </div>

      {/* Analyze summary */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-sky-400 shadow-card animate-fade-in stagger-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-sky-400/60 text-sky-400 text-xs font-semibold px-2 py-1 rounded-sm glow-cyan-sm">A</span>
          <h3 className="font-semibold text-sky-400 tracking-wider text-sm">ANÁLISIS — HALLAZGOS ESTADÍSTICOS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-400/40 to-transparent mb-3" />
        <div className="space-y-1 text-sm text-sky-300 font-mono">
          <p>
            ▸ VARIABLES ANALIZADAS:{' '}
            <span className="font-medium text-sky-400">{selectedColumns?.join(', ')}</span>
          </p>
          <p>
            ▸ VALORES ATÍPICOS DETECTADOS:{' '}
            <span className={`font-medium ${totalOutliers > 0 ? 'text-amber-400' : 'text-sky-400'}`}>
              {totalOutliers} {totalOutliers === 0 ? '(NINGUNO)' : 'VALORES ATÍPICOS'}
            </span>
          </p>
          {topCorrelations.length > 0 ? (
            <div>
              <p>▸ CORRELACIONES NOTABLES (|r| ≥ 0.5):</p>
              {topCorrelations.slice(0, 3).map((tc, i) => (
                <p key={i} className="ml-4 text-xs">
                  — {tc.pair}:{' '}
                  <span className={tc.value > 0 ? 'text-sky-400 font-medium' : 'text-red-400 font-medium'}>
                    r = {tc.value.toFixed(2)}
                  </span>
                </p>
              ))}
            </div>
          ) : (
            <p>▸ NO SE ENCONTRARON CORRELACIONES FUERTES (|r| ≥ 0.5).</p>
          )}
        </div>
      </div>

      {/* Construct summary */}
      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-sky-600 shadow-card animate-fade-in stagger-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-sky-600/60 text-sky-500 text-xs font-semibold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #0284C760' }}>C</span>
          <h3 className="font-semibold text-sky-500 tracking-wider text-sm">CONSTRUCCIÓN — CLUSTERS ENCONTRADOS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-600/40 to-transparent mb-3" />
        {centroids && centroids.length > 0 ? (
          <div className="space-y-2 text-sm text-sky-300 font-mono">
            <p>
              ▸ K-MEANS CON K = <span className="font-medium text-sky-500">{k || centroids.length}</span> CLUSTERS
            </p>
            {centroids.map((centroid, i) => {
              const size = clusters ? clusters.filter((c) => c === i).length : 0;
              const centroidStr = Object.entries(centroid)
                .slice(0, 3)
                .map(([col, v]) => `${col}: ${v.toFixed(1)}`)
                .join(' | ');
              return (
                <p key={i} className="text-xs ml-2 text-sky-400">
                  — CLUSTER {i + 1} ({size} pts): {centroidStr}
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-sky-500 text-sm font-mono">CLUSTERING AÚN NO EJECUTADO.</p>
        )}
      </div>

      {/* Execute recommendations */}
      {interpretations.length > 0 && (
        <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-sky-500 shadow-card animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sky-400 text-base">🧬</span>
            <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">RESUMEN CLÍNICO POR CLUSTER</h3>
          </div>
          <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-sky-900/40">
                  <th className="py-2 px-3 text-left text-sky-500 tracking-wider">Cluster</th>
                  <th className="py-2 px-3 text-left text-sky-500 tracking-wider">Perfil clínico</th>
                  <th className="py-2 px-3 text-right text-sky-500 tracking-wider">Pacientes</th>
                  <th className="py-2 px-3 text-center text-sky-500 tracking-wider">Riesgo</th>
                </tr>
              </thead>
              <tbody>
                {interpretations.map((interp) => {
                  const riskClass =
                    interp.riskLevel === 'ALTO'
                      ? 'text-red-300'
                      : interp.riskLevel === 'MEDIO'
                      ? 'text-amber-300'
                      : 'text-emerald-300';
                  return (
                    <tr key={interp.clusterId} className="border-t border-sky-900/20 hover:bg-sky-500/5">
                      <td className="py-2 px-3 text-sky-300 font-semibold">Cluster {interp.clusterId + 1}</td>
                      <td className="py-2 px-3 text-sky-200">{interp.label}</td>
                      <td className="py-2 px-3 text-right tabular-nums text-sky-400">{interp.size}</td>
                      <td className={`py-2 px-3 text-center font-bold ${riskClass}`}>{interp.riskLevel}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* Conclusion paragraph */}
          {(() => {
            const total = interpretations.length;
            const alto = interpretations.filter((i) => i.riskLevel === 'ALTO').length;
            const medio = interpretations.filter((i) => i.riskLevel === 'MEDIO').length;
            const normal = interpretations.filter((i) => i.riskLevel === 'NORMAL').length;
            if (alto === 0 && medio === 0) {
              return (
                <p className="text-sm font-mono text-emerald-300">
                  ✓ Todos los grupos se encuentran dentro de rangos clínicos normales.
                </p>
              );
            }
            return (
              <p className="text-sm font-mono text-sky-200">
                El análisis identificó <span className="text-sky-400 font-semibold">{total}</span> grupos clínicos.{' '}
                <span className="text-red-300 font-semibold">{alto}</span> {alto === 1 ? 'grupo presenta' : 'grupos presentan'} perfil de riesgo alto,{' '}
                <span className="text-amber-300 font-semibold">{medio}</span> perfil intermedio y{' '}
                <span className="text-emerald-300 font-semibold">{normal}</span> dentro de rangos normales.
                Se recomienda revisión prioritaria de los pacientes en clusters de riesgo alto.
              </p>
            );
          })()}
        </div>
      )}

      <div className="glass-card glass-card-hover rounded-sm p-5 border-l-2 border-amber-500 shadow-card animate-fade-in stagger-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="border border-amber-500/60 text-amber-400 text-xs font-semibold px-2 py-1 rounded-sm" style={{ boxShadow: '0 0 6px #F59E0B60' }}>E</span>
          <h3 className="font-semibold text-amber-400 tracking-wider text-sm">EJECUCIÓN — RECOMENDACIONES CLÍNICAS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-amber-400/40 to-transparent mb-3" />
        <ul className="space-y-2 text-sm text-sky-300 font-mono">
          {centroids && centroids.length > 0 && (
            <li>
              ▸ <span className="font-medium text-amber-400">{centroids.length} SEGMENTOS CLÍNICOS DISTINTOS</span> IDENTIFICADOS.
              CONSIDERE ESTRATEGIAS DIFERENCIADAS PARA CADA GRUPO DE PACIENTES.
            </li>
          )}
          {totalOutliers > 0 && (
            <li>
              ▸{' '}
              <span className="font-medium text-amber-400">{totalOutliers} VALORES ATÍPICOS</span> DETECTADOS.
              VERIFIQUE SI CORRESPONDEN A ERRORES DE CAPTURA O CASOS CLÍNICOS ESPECIALES.
            </li>
          )}
          {topCorrelations.length > 0 && (
            <li>
              ▸ VARIABLES ALTAMENTE CORRELACIONADAS PUEDEN INDICAR REDUNDANCIA CLÍNICA.
              CONSIDERE USAR SOLO LAS MÁS RELEVANTES EN MODELOS PREDICTIVOS FUTUROS.
            </li>
          )}
          <li>
            ▸ VALIDE LOS CLUSTERS CON EXPERTOS CLÍNICOS ANTES DE TOMAR DECISIONES
            DIAGNÓSTICAS O TERAPÉUTICAS BASADAS EN ESTOS SEGMENTOS.
          </li>
          <li>
            ▸ RECOPILE DATOS PERIÓDICAMENTE PARA DETECTAR CAMBIOS EN LOS PATRONES
            CLÍNICOS A LO LARGO DEL TIEMPO.
          </li>
        </ul>
      </div>

      {/* Action buttons */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card">
        <h3 className="font-mono font-semibold text-sky-400 mb-4 text-sm tracking-widest">◈ EXPORTAR INFORME</h3>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportPDF}
            disabled={!analysisResults}
            className="btn-primary"
            style={{background: 'linear-gradient(135deg, #EF4444, #DC2626)', opacity: analysisResults ? 1 : 0.5, cursor: analysisResults ? 'pointer' : 'not-allowed'}}
          >
            ◈ EXPORTAR PDF
          </button>
          <button onClick={handleExportTXT} className="btn-secondary">
            ◈ EXPORTAR TXT
          </button>
          <button onClick={onReset} className="btn-secondary ml-auto">
            ◈ NUEVO ANÁLISIS
          </button>
        </div>
      </div>
    </div>
  );
}
