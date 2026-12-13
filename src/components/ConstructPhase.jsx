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

const CLUSTER_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

function correlationColor(value) {
  const abs = Math.abs(value);
  if (value === 1) return '#93C5FD';
  if (abs >= 0.7) return value > 0 ? '#16A34A' : '#DC2626';
  if (abs >= 0.4) return value > 0 ? '#4ADE80' : '#F87171';
  return '#E5E7EB';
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
      const obj = { cluster: `Cluster ${ci + 1}`, size: rows.length };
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

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">🔨 Fase Construct</h2>
        <p className="text-gray-500 text-sm">
          Clustering K-Means, visualización de grupos y análisis de centroides.
        </p>
      </div>

      {/* K selector */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">⚙️ Configuración del clustering</h3>
        <div className="flex items-center gap-4">
          <label className="text-sm text-gray-600 font-medium">Número de clusters (K):</label>
          <input
            type="range"
            min={2}
            max={8}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="w-40 accent-blue-600"
          />
          <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full min-w-8 text-center">
            {k}
          </span>
        </div>
      </div>

      {/* Axis selectors */}
      {selectedColumns.length > 2 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm">🎯 Ejes del scatter plot</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Eje X:</label>
              <select
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                {selectedColumns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Eje Y:</label>
              <select
                value={yCol}
                onChange={(e) => setYCol(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">
          🗺️ Visualización de clusters — {xCol} vs {yCol}
        </h3>
        <ResponsiveContainer width="100%" height={320}>
          <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="x" name={xCol} label={{ value: xCol, position: 'insideBottom', offset: -10 }} tick={{ fontSize: 11 }} />
            <YAxis dataKey="y" name={yCol} label={{ value: yCol, angle: -90, position: 'insideLeft' }} tick={{ fontSize: 11 }} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Legend verticalAlign="top" />
            {Object.entries(scatterByCluster).map(([ci, points]) => (
              <Scatter
                key={ci}
                name={`Cluster ${Number(ci) + 1}`}
                data={points}
                fill={CLUSTER_COLORS[Number(ci) % CLUSTER_COLORS.length]}
                opacity={0.8}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Bar chart: cluster means */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">📊 Media por cluster (primera variable seleccionada)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={clusterStats} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="cluster" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey={selectedColumns[0]} radius={[4, 4, 0, 0]}>
              {clusterStats.map((_, i) => (
                <Cell key={i} fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Correlation heatmap */}
      {correlations && correlations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm">🌡️ Heatmap de correlaciones</h3>
          <div className="overflow-x-auto">
            <table className="text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-2 bg-gray-50 border border-gray-200 w-24"></th>
                  {selectedColumns.map((col) => (
                    <th key={col} className="p-2 bg-gray-50 border border-gray-200 font-semibold text-gray-600">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedColumns.map((rowCol, i) => (
                  <tr key={rowCol}>
                    <td className="p-2 bg-gray-50 border border-gray-200 font-semibold text-gray-600">{rowCol}</td>
                    {selectedColumns.map((_, j) => {
                      const val = correlations[i] ? correlations[i][j] : 0;
                      const bg = correlationColor(val);
                      return (
                        <td
                          key={j}
                          style={{ backgroundColor: bg }}
                          className="p-3 border border-gray-200 text-center font-medium text-gray-800 w-16"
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">📋 Resumen de clusters</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-3 py-2 text-left font-semibold text-gray-600">Cluster</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Tamaño</th>
                {selectedColumns.map((col) => (
                  <th key={col} className="px-3 py-2 text-right font-semibold text-gray-600">
                    {col} (centroide)
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {centroids.map((centroid, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="px-3 py-2 flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ backgroundColor: CLUSTER_COLORS[i % CLUSTER_COLORS.length] }}
                    />
                    <span className="font-medium text-gray-700">Cluster {i + 1}</span>
                  </td>
                  <td className="px-3 py-2 text-right text-gray-600">
                    {clusterStats[i]?.size || 0} pts
                  </td>
                  {selectedColumns.map((col) => (
                    <td key={col} className="px-3 py-2 text-right text-gray-600">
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
          className="px-6 py-3 rounded-xl font-semibold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-200"
        >
          Continuar a Ejecución →
        </button>
      </div>
    </div>
  );
}
