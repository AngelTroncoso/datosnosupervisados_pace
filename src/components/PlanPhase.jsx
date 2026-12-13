import React from 'react';
import FileUpload from './FileUpload';

export default function PlanPhase({
  data,
  columns,
  selectedColumns,
  objective,
  onColumnsChange,
  onObjectiveChange,
  onDataLoaded,
  onUseSampleData,
  onNext,
}) {
  const hasData = data && data.length > 0;
  const hasObjective = objective && objective.trim().length > 0;
  const selectedCount = selectedColumns ? selectedColumns.length : 0;
  const canContinue = hasData && hasObjective && selectedCount >= 2;

  const toggleColumn = (col) => {
    if (!selectedColumns) {
      onColumnsChange([col]);
      return;
    }
    if (selectedColumns.includes(col)) {
      onColumnsChange(selectedColumns.filter((c) => c !== col));
    } else {
      onColumnsChange([...selectedColumns, col]);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">📋 Fase Plan</h2>
        <p className="text-gray-500 text-sm">
          Define el objetivo del análisis y carga tu conjunto de datos.
        </p>
      </div>

      {/* Objective */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          🎯 Objetivo del análisis
        </label>
        <textarea
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
          rows={3}
          placeholder="Ejemplo: Segmentar clientes según su comportamiento de compra para personalizar campañas de marketing..."
          value={objective}
          onChange={(e) => onObjectiveChange(e.target.value)}
        />
        {!hasObjective && (
          <p className="text-xs text-amber-500 mt-1">⚠ Define el objetivo antes de continuar.</p>
        )}
      </div>

      {/* File upload */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">📁 Cargar datos</h3>
        <FileUpload onDataLoaded={onDataLoaded} />
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 border-t border-gray-200" />
          <span className="text-xs text-gray-400">o</span>
          <div className="flex-1 border-t border-gray-200" />
        </div>
        <button
          onClick={onUseSampleData}
          className="mt-3 w-full border border-blue-300 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50 transition-colors duration-200"
        >
          📊 Usar datos de ejemplo (clientes ficticios)
        </button>
      </div>

      {/* Column selector */}
      {hasData && columns && columns.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">
            🔢 Seleccionar columnas numéricas para analizar
          </h3>
          <p className="text-xs text-gray-400 mb-3">
            Elige al menos 2 columnas. Se encontraron {columns.length} columnas numéricas en tu
            archivo.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {columns.map((col) => (
              <label
                key={col}
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors duration-150 ${
                  selectedColumns && selectedColumns.includes(col)
                    ? 'border-blue-400 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedColumns ? selectedColumns.includes(col) : false}
                  onChange={() => toggleColumn(col)}
                  className="accent-blue-600"
                />
                <span className="text-sm text-gray-700 truncate">{col}</span>
              </label>
            ))}
          </div>
          {selectedCount < 2 && (
            <p className="text-xs text-amber-500 mt-2">
              ⚠ Selecciona al menos 2 columnas para continuar.
            </p>
          )}
        </div>
      )}

      {/* Continue button */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!canContinue}
          className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
            canContinue
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Continuar a Análisis →
        </button>
      </div>
    </div>
  );
}
