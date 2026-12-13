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
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">🚀 Fase Execute</h2>
        <p className="text-gray-500 text-sm">
          Resumen completo del análisis y recomendaciones bajo la metodología PACE.
        </p>
      </div>

      {/* Plan summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">P</span>
          <h3 className="font-semibold text-blue-800">Plan — Objetivo</h3>
        </div>
        <p className="text-blue-700 text-sm">{objective || 'No especificado'}</p>
        <div className="mt-2 flex gap-4 text-xs text-blue-600">
          <span>📁 {data?.length || 0} registros cargados</span>
          <span>🔢 {selectedColumns?.length || 0} columnas analizadas</span>
        </div>
      </div>

      {/* Analyze summary */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">A</span>
          <h3 className="font-semibold text-green-800">Analyze — Hallazgos estadísticos</h3>
        </div>
        <div className="space-y-1 text-sm text-green-700">
          <p>
            • Variables analizadas:{' '}
            <span className="font-medium">{selectedColumns?.join(', ')}</span>
          </p>
          <p>
            • Outliers detectados:{' '}
            <span className={`font-medium ${totalOutliers > 0 ? 'text-amber-600' : 'text-green-600'}`}>
              {totalOutliers} {totalOutliers === 0 ? '(ninguno)' : 'valores atípicos'}
            </span>
          </p>
          {topCorrelations.length > 0 ? (
            <div>
              <p>• Correlaciones destacadas (|r| ≥ 0.5):</p>
              {topCorrelations.slice(0, 3).map((tc, i) => (
                <p key={i} className="ml-4 text-xs">
                  — {tc.pair}:{' '}
                  <span className={tc.value > 0 ? 'text-green-700 font-medium' : 'text-red-600 font-medium'}>
                    r = {tc.value.toFixed(2)}
                  </span>
                </p>
              ))}
            </div>
          ) : (
            <p>• No se encontraron correlaciones fuertes (|r| ≥ 0.5).</p>
          )}
        </div>
      </div>

      {/* Construct summary */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded">C</span>
          <h3 className="font-semibold text-purple-800">Construct — Clusters encontrados</h3>
        </div>
        {centroids && centroids.length > 0 ? (
          <div className="space-y-2 text-sm text-purple-700">
            <p>
              • K-Means con K = <span className="font-medium">{k || centroids.length}</span> clusters
            </p>
            {centroids.map((centroid, i) => {
              const size = clusters ? clusters.filter((c) => c === i).length : 0;
              const centroidStr = Object.entries(centroid)
                .slice(0, 3)
                .map(([col, v]) => `${col}: ${v.toFixed(1)}`)
                .join(' | ');
              return (
                <p key={i} className="text-xs ml-2">
                  — Cluster {i + 1} ({size} pts): {centroidStr}
                </p>
              );
            })}
          </div>
        ) : (
          <p className="text-purple-600 text-sm">No se ejecutó clustering aún.</p>
        )}
      </div>

      {/* Execute recommendations */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">E</span>
          <h3 className="font-semibold text-orange-800">Execute — Recomendaciones</h3>
        </div>
        <ul className="space-y-2 text-sm text-orange-700">
          {centroids && centroids.length > 0 && (
            <li>
              • Se identificaron <span className="font-medium">{centroids.length} segmentos distintos</span>.
              Considere estrategias diferenciadas para cada grupo.
            </li>
          )}
          {totalOutliers > 0 && (
            <li>
              • Se detectaron{' '}
              <span className="font-medium">{totalOutliers} valores atípicos</span>. Revise si
              corresponden a errores de captura o casos especiales que requieran tratamiento individual.
            </li>
          )}
          {topCorrelations.length > 0 && (
            <li>
              • Las variables con alta correlación pueden indicar redundancia. Considere usar solo
              las más relevantes para modelos predictivos futuros.
            </li>
          )}
          <li>
            • Valide los clusters con expertos del dominio antes de tomar decisiones estratégicas
            basadas en estos segmentos.
          </li>
          <li>
            • Recolecte datos adicionales periódicamente para detectar cambios en los patrones de
            comportamiento a lo largo del tiempo.
          </li>
        </ul>
      </div>

      {/* Action buttons */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-4 text-sm">📤 Exportar reporte</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-red-700 shadow transition-colors duration-200"
          >
            📄 Exportar PDF
          </button>
          <button
            onClick={handleExportTXT}
            className="flex items-center gap-2 bg-gray-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-gray-700 shadow transition-colors duration-200"
          >
            📝 Exportar TXT
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-2 border border-blue-300 text-blue-600 px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors duration-200 ml-auto"
          >
            🔄 Comenzar nuevo análisis
          </button>
        </div>
      </div>
    </div>
  );
}
