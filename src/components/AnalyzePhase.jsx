import React, { useMemo } from 'react';
import { computeDescriptiveStats, detectOutliers, computeCorrelationMatrix } from '../utils/statistics';

function correlationColor(value) {
  const abs = Math.abs(value);
  if (abs >= 0.7) return value > 0 ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900';
  if (abs >= 0.4) return value > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-700';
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
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">🔍 Fase Analyze</h2>
        <p className="text-gray-500 text-sm">
          Estadísticas descriptivas, detección de outliers y correlaciones entre variables.
        </p>
      </div>

      {/* Descriptive stats table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">📊 Estadísticas descriptivas</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-3 py-2 text-left font-semibold text-gray-600">Columna</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Media</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Mediana</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Desv. Est.</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Mín</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Máx</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Q1</th>
                <th className="px-3 py-2 text-right font-semibold text-gray-600">Q3</th>
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((col) => {
                const s = stats[col];
                return (
                  <tr key={col} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-800">{col}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.mean.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.median.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.stdDev.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.min.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.max.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.q1.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-gray-600">{s.q3.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outliers */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm">
          ⚠️ Outliers detectados (método IQR)
          <span className="ml-2 bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">
            {totalOutliers} total
          </span>
        </h3>
        {totalOutliers === 0 ? (
          <p className="text-sm text-green-600">✅ No se detectaron outliers en las columnas seleccionadas.</p>
        ) : (
          <div className="space-y-2">
            {selectedColumns.map((col) => {
              const outs = outliers[col];
              if (!outs || outs.length === 0) return null;
              return (
                <div key={col} className="flex flex-wrap gap-1 items-center">
                  <span className="text-xs font-medium text-gray-700 w-28 shrink-0">{col}:</span>
                  {outs.map((idx) => (
                    <span
                      key={idx}
                      className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200"
                    >
                      fila {idx + 1}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Correlation matrix */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-700 mb-1 text-sm">🔗 Matriz de correlación (Pearson)</h3>
        <p className="text-xs text-gray-400 mb-3">
          Verde = correlación positiva · Rojo = correlación negativa · Intensidad proporcional a la magnitud
        </p>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse">
            <thead>
              <tr>
                <th className="p-2 bg-gray-50 border border-gray-200"></th>
                {selectedColumns.map((col) => (
                  <th key={col} className="p-2 bg-gray-50 border border-gray-200 font-semibold text-gray-600 max-w-20 truncate">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selectedColumns.map((rowCol, i) => (
                <tr key={rowCol}>
                  <td className="p-2 bg-gray-50 border border-gray-200 font-semibold text-gray-600">
                    {rowCol}
                  </td>
                  {selectedColumns.map((_, j) => {
                    const val = corrMatrix[i][j];
                    return (
                      <td
                        key={j}
                        className={`p-2 border border-gray-200 text-center ${correlationColor(val)}`}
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
          className="px-6 py-3 rounded-xl font-semibold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-200"
        >
          Continuar a Construcción →
        </button>
      </div>
    </div>
  );
}
