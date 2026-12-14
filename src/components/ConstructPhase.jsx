import React, { useState, useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { runKMeans, computeElbow, computeSilhouette, interpretClusters } from '../utils/clustering';

const CLUSTER_COLORS = ['#0EA5E9', '#38BDF8', '#0284C7', '#FF6B35', '#BF5FFF', '#FF2D78', '#00E5FF', '#FFEB3B'];

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid #0EA5E960',
  borderRadius: '2px',
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: '11px',
  color: '#38BDF8',
};

const CHART_LEGEND_STYLE = {
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: '11px',
  color: '#7dd3fc',
};

function correlationColor(value) {
  const abs = Math.abs(value);
  if (value === 1) return '#0EA5E940';
  if (abs >= 0.7) return value > 0 ? '#0EA5E980' : '#FF444480';
  if (abs >= 0.4) return value > 0 ? '#0EA5E930' : '#FF444430';
  return '#0F172A';
}

function ScatterIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 inline-block mr-1 -mt-0.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
    </svg>
  );
}

function BarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 inline-block mr-1 -mt-0.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
  );
}

function HeatIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 inline-block mr-1 -mt-0.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  );
}

export default function ConstructPhase({ data, selectedColumns, analysisResults, onClusteringComplete, onNext }) {
  const [k, setK] = useState(3);
  const [xCol, setXCol] = useState(selectedColumns[0]);
  const [yCol, setYCol] = useState(selectedColumns[1] || selectedColumns[0]);

  const { clusters, centroids } = useMemo(
    () => runKMeans(data, selectedColumns, k),
    [data, selectedColumns, k]
  );

  const scatterData = useMemo(
    () =>
      data.map((row, i) => ({
        x: Number(row[xCol]),
        y: Number(row[yCol]),
        cluster: clusters[i],
      })),
    [data, xCol, yCol, clusters]
  );

  const scatterByCluster = useMemo(() => {
    const groups = {};
    scatterData.forEach((pt) => {
      if (!groups[pt.cluster]) groups[pt.cluster] = [];
      groups[pt.cluster].push({ x: pt.x, y: pt.y });
    });
    return groups;
  }, [scatterData]);

  const clusterStats = useMemo(() => {
    return Array.from({ length: k }, (_, ci) => {
      const rows = data.filter((_, i) => clusters[i] === ci);
      const obj = { cluster: `C${ci + 1}`, size: rows.length };
      selectedColumns.forEach((col) => {
        const vals = rows.map((r) => Number(r[col])).filter((v) => !isNaN(v));
        obj[col] = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      });
      return obj;
    });
  }, [data, clusters, k, selectedColumns]);

  // Cluster imbalance insight
  const clusterImbalance = useMemo(() => {
    if (!clusterStats || clusterStats.length === 0 || data.length === 0) return null;
    const total = data.length;
    for (let i = 0; i < clusterStats.length; i++) {
      const pct = (clusterStats[i].size / total) * 100;
      if (pct > 60) {
        return { clusterIndex: i, pct: pct.toFixed(1) };
      }
    }
    return null;
  }, [clusterStats, data]);

  const correlations = analysisResults?.correlations || [];

  const interpretations = useMemo(
    () => interpretClusters(data, selectedColumns, clusters),
    [data, selectedColumns, clusters]
  );

  const elbowData = useMemo(() => {
    if (!data || selectedColumns.length < 2) return null;
    return computeElbow(data, selectedColumns);
  }, [data, selectedColumns]);

  const silhouetteData = useMemo(() => {
    if (!data || selectedColumns.length < 2) return null;
    return computeSilhouette(data, selectedColumns);
  }, [data, selectedColumns]);

  const handleNext = () => {
    onClusteringComplete({ clusters, centroids, k });
    onNext();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-semibold text-sky-400 mb-1 tracking-wider">
          ▸ FASE: CONSTRUCCIÓN
        </h2>
        <p className="text-sky-500/70 text-sm font-mono tracking-wider">
          CLUSTERING K-MEANS · VISUALIZACIÓN DE GRUPOS · ANÁLISIS DE CENTROIDES
        </p>
      </div>

      {/* ── Elbow & Silhouette evaluation section ── */}
      {selectedColumns.length < 2 ? (
        <div className="text-sky-400 text-sm text-center py-4">
          Selecciona al menos 2 variables para evaluar clusters
        </div>
      ) : !elbowData || !silhouetteData ? (
        <div className="flex gap-4 mb-6">
          <div className="flex-1 h-48 bg-gray-800/60 rounded-xl animate-pulse" />
          <div className="flex-1 h-48 bg-gray-800/60 rounded-xl animate-pulse" />
        </div>
      ) : (
        <>
          {/* Normalization banner */}
          <div className="bg-sky-900/40 border border-sky-700/50 rounded-lg p-3 text-sky-300 text-sm mb-4">
            Los datos fueron normalizados con escalado estándar (z-score) antes del análisis para garantizar que variables con distintas unidades clínicas (g/dL, mg/dL, 10³/µL) contribuyan equitativamente al clustering.
          </div>

          {/* Two charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Chart 1 — Elbow Method */}
            {(() => {
              const optimalElbowK = (() => {
                if (elbowData.length < 3) return elbowData[0]?.k ?? 2;
                const d2 = elbowData.slice(1, -1).map((_, i) =>
                  elbowData[i].inertia - 2 * elbowData[i + 1].inertia + elbowData[i + 2].inertia
                );
                return elbowData[d2.indexOf(Math.max(...d2)) + 1].k;
              })();
              return (
                <div className="bg-gray-900/60 border border-sky-800/40 rounded-xl p-4">
                  <p className="text-sky-300 font-semibold text-sm mb-2">📊 Método del Codo — Inercia por K</p>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={elbowData} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                      <CartesianGrid stroke="#0EA5E9" strokeOpacity={0.1} />
                      <XAxis dataKey="k" label={{ value: 'K (clusters)', position: 'insideBottom', offset: -10, fill: '#7dd3fc', fontSize: 11 }} tick={{ fontSize: 11, fill: '#7dd3fc' }} />
                      <YAxis label={{ value: 'Inercia (WCSS)', angle: -90, position: 'insideLeft', fill: '#7dd3fc', fontSize: 11 }} tick={{ fontSize: 11, fill: '#7dd3fc' }} />
                      <Tooltip content={({ payload }) => payload && payload.length ? (
                        <div style={{ backgroundColor: '#0F172A', border: '1px solid #38BDF8', borderRadius: 4, padding: '6px 10px', fontSize: 11, color: '#38BDF8', fontFamily: 'JetBrains Mono, monospace' }}>
                          K: {payload[0]?.payload.k} — Inercia: {Number(payload[0]?.value).toFixed(2)}
                        </div>
                      ) : null} />
                      <ReferenceLine x={optimalElbowK} stroke="#F59E0B" strokeDasharray="4 4" label={{ value: `K=${optimalElbowK}`, fill: '#F59E0B', fontSize: 11 }} />
                      <Line type="monotone" dataKey="inertia" stroke="#38BDF8" strokeWidth={2} dot={{ fill: '#38BDF8', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              );
            })()}

            {/* Chart 2 — Silhouette Coefficient */}
            {(() => {
              const optimalSilhouetteK = silhouetteData.reduce((best, d) => d.score > best.score ? d : best, silhouetteData[0]).k;
              return (
                <div className="bg-gray-900/60 border border-sky-800/40 rounded-xl p-4">
                  <p className="text-sky-300 font-semibold text-sm mb-2">📊 Coeficiente de Silueta por K</p>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={silhouetteData} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                      <CartesianGrid stroke="#0EA5E9" strokeOpacity={0.1} />
                      <XAxis dataKey="k" tick={{ fontSize: 11, fill: '#7dd3fc' }} />
                      <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: '#7dd3fc' }} />
                      <Tooltip content={({ payload }) => payload && payload.length ? (
                        <div style={{ backgroundColor: '#0F172A', border: '1px solid #38BDF8', borderRadius: 4, padding: '6px 10px', fontSize: 11, color: '#38BDF8', fontFamily: 'JetBrains Mono, monospace' }}>
                          K: {payload[0]?.payload.k} — Silueta: {Number(payload[0]?.value).toFixed(4)}
                        </div>
                      ) : null} />
                      <Bar dataKey="score">
                        {silhouetteData.map((d) => (
                          <Cell key={d.k} fill={d.k === optimalSilhouetteK ? '#10B981' : '#38BDF8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <p className="text-sky-400/70 text-xs mt-1">Valores cercanos a 1 indican clusters bien definidos</p>
                </div>
              );
            })()}
          </div>

          {/* Recommendation card */}
          {(() => {
            const optimalElbowK = (() => {
              if (elbowData.length < 3) return elbowData[0]?.k ?? 2;
              const d2 = elbowData.slice(1, -1).map((_, i) =>
                elbowData[i].inertia - 2 * elbowData[i + 1].inertia + elbowData[i + 2].inertia
              );
              return elbowData[d2.indexOf(Math.max(...d2)) + 1].k;
            })();
            const optimalSilhouetteK = silhouetteData.reduce((best, d) => d.score > best.score ? d : best, silhouetteData[0]).k;
            return (
              <div className="bg-gray-900/60 border border-sky-800/40 rounded-xl p-4 mb-6">
                <p className="text-sky-300 font-semibold text-sm mb-3">🔬 Recomendación de K Óptimo</p>
                <div className="flex flex-col md:flex-row gap-4 mb-3">
                  <div className="flex-1">
                    <p className="text-sky-300 text-sm font-semibold">Método del Codo: K = {optimalElbowK}</p>
                    <p className="text-sky-400/80 text-xs mt-1">Busca el punto de inflexión donde agregar más clusters aporta poca mejora en la cohesión interna.</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sky-300 text-sm font-semibold">Coeficiente de Silueta: K = {optimalSilhouetteK}</p>
                    <p className="text-sky-400/80 text-xs mt-1">Mide qué tan similares son los puntos de un cluster comparados con los del cluster más cercano.</p>
                  </div>
                </div>
                {optimalElbowK === optimalSilhouetteK ? (
                  <div className="bg-emerald-900/50 border border-emerald-500/50 text-emerald-300 rounded-lg px-3 py-2 text-sm">
                    ✓ Ambos métodos coinciden en K={optimalElbowK}
                  </div>
                ) : (
                  <div className="bg-amber-900/50 border border-amber-500/50 text-amber-300 rounded-lg px-3 py-2 text-sm">
                    ⚠ Inercia sugiere K={optimalElbowK} · Silueta sugiere K={optimalSilhouetteK} — se recomienda usar K={optimalSilhouetteK} (silueta)
                  </div>
                )}
              </div>
            );
          })()}
        </>
      )}

      {/* ── Clinical Interpretation Section ── */}
      {interpretations.length > 0 && (
        <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sky-400 text-base">🧬</span>
            <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">INTERPRETACIÓN CLÍNICA DE CLUSTERS</h3>
          </div>
          <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interpretations.map((interp) => {
              const riskBadge =
                interp.riskLevel === 'ALTO'
                  ? 'bg-red-900/40 text-red-300 border border-red-500/40'
                  : interp.riskLevel === 'MEDIO'
                  ? 'bg-amber-900/40 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40';

              const riskIcon =
                interp.riskLevel === 'ALTO' ? (
                  <span className="text-red-400 text-lg">⚠</span>
                ) : interp.riskLevel === 'MEDIO' ? (
                  <span className="text-amber-400 text-lg">⚡</span>
                ) : (
                  <span className="text-emerald-400 text-lg">✓</span>
                );

              return (
                <div
                  key={interp.clusterId}
                  className="bg-gray-900/60 border border-sky-800/40 rounded-xl p-4"
                >
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <span className="font-mono font-bold text-sky-300 text-sm">
                      Cluster {interp.clusterId + 1}
                    </span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-sky-900/40 border border-sky-500/40 text-sky-300">
                      {interp.size} pacientes
                    </span>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${riskBadge}`}>
                      Riesgo {interp.riskLevel}
                    </span>
                    <span className="ml-auto">{riskIcon}</span>
                  </div>

                  {/* Clinical label */}
                  <p className="text-sky-200 text-xs font-mono mb-3 leading-relaxed">{interp.label}</p>

                  {/* Means table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-sky-900/40">
                          <th className="py-1 px-2 text-left text-sky-500 tracking-wider">Variable</th>
                          <th className="py-1 px-2 text-right text-sky-500 tracking-wider">Media cluster</th>
                          <th className="py-1 px-2 text-right text-sky-500 tracking-wider">Media global</th>
                          <th className="py-1 px-2 text-center text-sky-500 tracking-wider">Nivel</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedColumns.map((col) => {
                          const level = interp.levels[col];
                          const levelClass =
                            level === 'ALTO'
                              ? 'text-red-300'
                              : level === 'BAJO'
                              ? 'text-sky-300'
                              : 'text-sky-500';
                          // global mean is recomputed here for display
                          const globalVals = data
                            .map((r) => Number(r[col]))
                            .filter((v) => !isNaN(v));
                          const globalMean =
                            globalVals.length > 0
                              ? globalVals.reduce((a, b) => a + b, 0) / globalVals.length
                              : 0;
                          return (
                            <tr key={col} className="border-t border-sky-900/20 hover:bg-sky-500/5">
                              <td className="py-1 px-2 text-sky-400">{col}</td>
                              <td className="py-1 px-2 text-right tabular-nums text-sky-200">
                                {interp.means[col].toFixed(2)}
                              </td>
                              <td className="py-1 px-2 text-right tabular-nums text-sky-400/70">
                                {globalMean.toFixed(2)}
                              </td>
                              <td className={`py-1 px-2 text-center font-semibold ${levelClass}`}>
                                {level}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* K selector */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-1">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <h3 className="font-mono font-semibold text-sky-400 text-sm tracking-widest">CONFIGURACIÓN DEL CLUSTERING</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <div className="flex items-center gap-4">
          <label className="text-sm text-sky-500 font-mono tracking-wider">NÚMERO DE CLUSTERS (K):</label>
          <input
            type="range"
            min={2}
            max={8}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-40 accent-sky-400"
          />
          <span className="border border-sky-500/60 text-sky-400 text-sm font-mono font-bold px-3 py-1 rounded-sm min-w-8 text-center glow-cyan-sm">
            {k}
          </span>
        </div>
      </div>

      {/* Axis selectors */}
      {selectedColumns.length > 2 && (
        <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-2">
          <h3 className="font-mono font-semibold text-sky-400 mb-3 text-sm tracking-widest">◈ EJES DEL GRÁFICO DE DISPERSIÓN</h3>
          <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-sky-500 font-mono tracking-wider">EJE X:</label>
              <select
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="border border-sky-500/40 rounded-sm px-2 py-1 text-sm font-mono bg-dark-bg text-sky-300 focus:outline-none focus:border-sky-400 cursor-pointer"
              >
                {selectedColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-sky-500 font-mono tracking-wider">EJE Y:</label>
              <select
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                className="border border-sky-500/40 rounded-sm px-2 py-1 text-sm font-mono bg-dark-bg text-sky-300 focus:outline-none focus:border-sky-400 cursor-pointer"
              >
                {selectedColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Scatter chart */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-3">
        <h3 className="font-mono font-semibold text-sky-400 mb-3 text-sm tracking-widest">
          <ScatterIcon />
          VISUALIZACIÓN DE CLUSTERS — {xCol} vs {yCol}
        </h3>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <ResponsiveContainer width="100%" height={320}>
          <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: 20 }}>
            <CartesianGrid stroke="#0EA5E9" strokeOpacity={0.1} />
            <XAxis dataKey="x" name={xCol} label={{ value: xCol, position: 'insideBottom', offset: -10, fill: '#7dd3fc' }} tick={{ fontSize: 11, fill: '#7dd3fc' }} />
            <YAxis dataKey="y" name={yCol} label={{ value: yCol, angle: -90, position: 'insideLeft', fill: '#7dd3fc' }} tick={{ fontSize: 11, fill: '#7dd3fc' }} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: '#0EA5E940' }}
              contentStyle={CHART_TOOLTIP_STYLE}
            />
            <Legend verticalAlign="top" wrapperStyle={CHART_LEGEND_STYLE} />
            {Object.entries(scatterByCluster).map(([ci, points], index) => (
              <Scatter
                key={ci}
                name={`Cluster ${Number(ci) + 1}`}
                data={points}
                fill={CLUSTER_COLORS[Number(ci) % CLUSTER_COLORS.length]}
                opacity={0.85}
                animationDuration={800}
                animationBegin={index * 100}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>

        {/* Cluster imbalance callout */}
        {clusterImbalance && (
          <div className="mt-4 p-3 border border-amber-500/50 rounded-sm bg-amber-500/10 flex items-start gap-2">
            <span className="text-amber-400 text-base mt-0.5">⚠</span>
            <p className="text-amber-300 text-xs font-mono">
              <span className="font-bold">DESBALANCE DE CLUSTERS:</span> El Cluster {clusterImbalance.clusterIndex + 1} contiene{' '}
              <span className="text-amber-400 font-bold">{clusterImbalance.pct}%</span> de todos los datos.
              Considere ajustar K o revisar la distribución de datos.
            </p>
          </div>
        )}
      </div>

      {/* Bar chart: cluster means */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-4">
        <h3 className="font-mono font-semibold text-sky-400 mb-3 text-sm tracking-widest">
          <BarIcon />
          MEDIA POR CLUSTER (PRIMERA VARIABLE SELECCIONADA)
        </h3>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={clusterStats} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
            <CartesianGrid stroke="#0EA5E9" strokeOpacity={0.1} />
            <XAxis dataKey="cluster" tick={{ fontSize: 11, fill: '#7dd3fc', fontFamily: 'JetBrains Mono, monospace' }} />
            <YAxis tick={{ fontSize: 11, fill: '#7dd3fc', fontFamily: 'JetBrains Mono, monospace' }} />
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            <Legend wrapperStyle={CHART_LEGEND_STYLE} />
            <Bar dataKey={selectedColumns[0]} radius={[2, 2, 0, 0]} isAnimationActive={true} animationDuration={600}>
              {clusterStats.map((_, i) => (
                <Cell key={i} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Correlation heatmap */}
      {correlations && correlations.length > 0 && (
        <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-5">
          <h3 className="font-mono font-semibold text-sky-400 mb-3 text-sm tracking-widest">
            <HeatIcon />
            MAPA DE CALOR — CORRELACIONES
          </h3>
          <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse font-mono">
              <thead>
                <tr>
                  <th className="p-2 border border-sky-900/40 bg-dark-bg/80 w-24"></th>
                  {selectedColumns.map((col) => (
                    <th key={col} className="p-2 border border-sky-900/40 bg-dark-bg/80 font-semibold text-sky-500 tracking-wider">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedColumns.map((rowCol, i) => (
                  <tr key={rowCol}>
                    <td className="p-2 border border-sky-900/40 bg-dark-bg/80 font-semibold text-sky-500 tracking-wider">{rowCol}</td>
                    {selectedColumns.map((_, j) => {
                      const val = correlations[i] ? correlations[i][j] : 0;
                      const bg = correlationColor(val);
                      const isRedundant = i !== j && Math.abs(val) >= 0.9;
                      return (
                        <td
                          key={j}
                          style={{ backgroundColor: isRedundant ? 'rgba(245,158,11,0.2)' : bg }}
                          className={`p-3 border text-center font-medium w-16 ${isRedundant ? 'text-amber-300 border-amber-500/40' : 'text-sky-200 border-sky-900/30'}`}
                          title={isRedundant ? `Correlación redundante: |r| = ${Math.abs(val).toFixed(2)} ≥ 0.9` : undefined}
                        >
                          {val.toFixed(2)}
                          {isRedundant && (
                            <div className="text-[9px] text-amber-400 mt-0.5">Correlación redundante</div>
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
      )}

      {/* Cluster summary table */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card">
        <h3 className="font-mono font-semibold text-sky-400 mb-3 text-sm tracking-widest">◈ RESUMEN DE CLUSTERS</h3>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-sky-900/50">
                <th className="px-3 py-2 text-left font-semibold text-sky-500 tracking-wider">CLUSTER</th>
                <th className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">TAMAÑO</th>
                {selectedColumns.map((col) => (
                  <th key={col} className="px-3 py-2 text-right font-semibold text-sky-500 tracking-wider tabular-nums">
                    {col} (CENTROIDE)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {centroids.map((centroid, i) => (
                <tr key={i} className="border-t border-sky-900/20 hover:bg-sky-500/5 transition-colors">
                  <td className="px-3 py-2 flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-sm"
                      style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length], boxShadow: `0 0 6px ${CLUSTER_COLORS[i % CLUSTER_COLORS.length]}` }}
                    />
                    <span className="font-medium text-sky-300">CLUSTER {i + 1}</span>
                  </td>
                  <td className="px-3 py-2 text-right text-sky-400 tabular-nums">
                    {clusterStats[i]?.size || 0} pts
                  </td>
                  {selectedColumns.map((col) => (
                    <td key={col} className="px-3 py-2 text-right text-sky-400 tabular-nums">
                      {centroid[col] != null ? centroid[col].toFixed(2) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={handleNext} className="btn-primary transition-all duration-200">
          CONTINUAR A EJECUCIÓN →
        </button>
      </div>
    </div>
  );
}
