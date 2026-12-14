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
  ResponsiveContainer,
} from 'recharts';
import { runKMeans } from '../utils/clustering';

const CLUSTER_COLORS = ['#00FFFF', '#39FF14', '#0080FF', '#FF6B35', '#BF5FFF', '#FF2D78', '#00E5FF', '#FFEB3B'];

function correlationColor(value) {
  const abs = Math.abs(value);
  if (value === 1) return '#00FFFF40';
  if (abs >= 0.7) return value > 0 ? '#39FF1480' : '#FF444480';
  if (abs >= 0.4) return value > 0 ? '#39FF1430' : '#FF444430';
  return '#0F0F1A';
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

  // Group scatter data by cluster
  const scatterByCluster = useMemo(() => {
    const groups = {};
    scatterData.forEach((pt) => {
      if (!groups[pt.cluster]) groups[pt.cluster] = [];
      groups[pt.cluster].push({ x: pt.x, y: pt.y });
    });
    return groups;
  }, [scatterData]);

  // Cluster stats for bar chart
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

  const correlations = analysisResults?.correlations || [];

  const handleNext = () => {
    onClusteringComplete({ clusters, centroids, k });
    onNext();
  };

  const chartStyle = {
    backgroundColor: 'transparent',
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-orbitron font-bold text-neon-cyan mb-1 tracking-wider">
          ▸ PHASE: CONSTRUCT
        </h2>
        <p className="text-cyan-500/70 text-sm font-mono tracking-wider">
          K-MEANS CLUSTERING · GROUP VISUALIZATION · CENTROID ANALYSIS
        </p>
      </div>

      {/* K selector */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ CLUSTERING CONFIGURATION</h3>
        <div className="flex items-center gap-4">
          <label className="text-sm text-cyan-500 font-mono tracking-wider">NUMBER OF CLUSTERS (K):</label>
          <input
            type="range"
            min={2}
            max={8}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-40 accent-cyan-400"
          />
          <span className="border border-neon-cyan/60 text-neon-cyan text-sm font-mono font-bold px-3 py-1 rounded-sm min-w-8 text-center glow-cyan-sm">
            {k}
          </span>
        </div>
      </div>

      {/* Axis selectors */}
      {selectedColumns.length > 2 && (
        <div className="glass-card rounded-sm p-5">
          <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ SCATTER PLOT AXES</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-cyan-500 font-mono tracking-wider">X AXIS:</label>
              <select
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="border border-cyan-500/40 rounded-sm px-2 py-1 text-sm font-mono bg-dark-bg text-cyan-300 focus:outline-none focus:border-neon-cyan"
              >
                {selectedColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-cyan-500 font-mono tracking-wider">Y AXIS:</label>
              <select
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                className="border border-cyan-500/40 rounded-sm px-2 py-1 text-sm font-mono bg-dark-bg text-cyan-300 focus:outline-none focus:border-neon-cyan"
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
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">
          ◈ CLUSTER VISUALIZATION — {xCol} vs {yCol}
        </h3>
        <ResponsiveContainer width="100%" height={320}>
          <ScatterChart style={chartStyle} margin={{ top: 10, right: 30, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#00FFFF15" />
            <XAxis dataKey="x" name={xCol} label={{ value: xCol, position: 'insideBottom', offset: -10, fill: '#22d3ee' }} tick={{ fontSize: 11, fill: '#22d3ee' }} />
            <YAxis dataKey="y" name={yCol} label={{ value: yCol, angle: -90, position: 'insideLeft', fill: '#22d3ee' }} tick={{ fontSize: 11, fill: '#22d3ee' }} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: '#00FFFF40' }}
              contentStyle={{ backgroundColor: '#0F0F1A', border: '1px solid #00FFFF40', borderRadius: '2px', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#00FFFF' }}
            />
            <Legend verticalAlign="top" wrapperStyle={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px' }} />
            {Object.entries(scatterByCluster).map(([ci, points]) => (
              <Scatter
                key={ci}
                name={`Cluster ${Number(ci) + 1}`}
                data={points}
                fill={CLUSTER_COLORS[Number(ci) % CLUSTER_COLORS.length]}
                opacity={0.85}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Bar chart: cluster means */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ MEAN PER CLUSTER (FIRST SELECTED VARIABLE)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={clusterStats} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#00FFFF15" />
            <XAxis dataKey="cluster" tick={{ fontSize: 11, fill: '#22d3ee', fontFamily: 'JetBrains Mono, monospace' }} />
            <YAxis tick={{ fontSize: 11, fill: '#22d3ee', fontFamily: 'JetBrains Mono, monospace' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0F0F1A', border: '1px solid #00FFFF40', borderRadius: '2px', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#00FFFF' }}
            />
            <Bar dataKey={selectedColumns[0]} radius={[2, 2, 0, 0]}>
              {clusterStats.map((_, i) => (
                <Cell key={i} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Correlation heatmap */}
      {correlations && correlations.length > 0 && (
        <div className="glass-card rounded-sm p-5">
          <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ CORRELATION HEATMAP</h3>
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse font-mono">
              <thead>
                <tr>
                  <th className="p-2 border border-cyan-900/40 bg-dark-bg/80 w-24"></th>
                  {selectedColumns.map((col) => (
                    <th key={col} className="p-2 border border-cyan-900/40 bg-dark-bg/80 font-semibold text-cyan-500 tracking-wider">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedColumns.map((rowCol, i) => (
                  <tr key={rowCol}>
                    <td className="p-2 border border-cyan-900/40 bg-dark-bg/80 font-semibold text-cyan-500 tracking-wider">{rowCol}</td>
                    {selectedColumns.map((_, j) => {
                      const val = correlations[i] ? correlations[i][j] : 0;
                      const bg = correlationColor(val);
                      return (
                        <td
                          key={j}
                          style={{ backgroundColor: bg }}
                          className="p-3 border border-cyan-900/30 text-center font-medium text-cyan-200 w-16"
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
      )}

      {/* Cluster summary table */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="font-mono font-semibold text-cyan-400 mb-3 text-sm tracking-widest">◈ CLUSTER SUMMARY</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-cyan-900/50">
                <th className="px-3 py-2 text-left font-semibold text-cyan-500 tracking-wider">CLUSTER</th>
                <th className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">SIZE</th>
                {selectedColumns.map((col) => (
                  <th key={col} className="px-3 py-2 text-right font-semibold text-cyan-500 tracking-wider">
                    {col} (CENTROID)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {centroids.map((centroid, i) => (
                <tr key={i} className="border-t border-cyan-900/20 hover:bg-cyan-500/5 transition-colors">
                  <td className="px-3 py-2 flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-sm"
                      style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length], boxShadow: `0 0 6px ${CLUSTER_COLORS[i % CLUSTER_COLORS.length]}` }}
                    />
                    <span className="font-medium text-cyan-300">CLUSTER {i + 1}</span>
                  </td>
                  <td className="px-3 py-2 text-right text-cyan-400">
                    {clusterStats[i]?.size || 0} pts
                  </td>
                  {selectedColumns.map((col) => (
                    <td key={col} className="px-3 py-2 text-right text-cyan-400">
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
        <button
          onClick={handleNext}
          className="px-6 py-3 rounded-sm font-mono font-semibold text-sm bg-gradient-to-r from-cyan-500 to-electric-blue text-black hover:shadow-[0_0_15px_#00FFFF] shadow-md transition-all duration-200 tracking-widest"
        >
          CONTINUE TO EXECUTION →
        </button>
      </div>
    </div>
  );
}
