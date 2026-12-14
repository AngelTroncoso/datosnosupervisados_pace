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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      {/* Banner card with clinical team image */}
      <div className="relative rounded-xl overflow-hidden mb-6" style={{ height: '140px' }}>
        <img
          src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80"
          alt="Equipo médico analizando datos clínicos"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(10,15,30,0.85), rgba(14,165,233,0.4))' }} />
        <div className="relative z-10 flex items-center h-full px-6">
          <div>
            <h3 className="text-white font-semibold text-lg">Configuración del Estudio</h3>
            <p className="text-sky-300 text-sm">Defina los parámetros del análisis clínico</p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-sky-400 mb-1 tracking-wider">
          ▸ FASE: PLAN
        </h2>
        <p className="text-sky-500/70 text-sm font-mono tracking-wider">
          DEFINA EL OBJETIVO DEL ANÁLISIS Y CARGUE SU DATASET
        </p>
      </div>

      {/* Objective */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-1">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
          <label className="block text-sm font-mono font-semibold text-sky-400 tracking-widest">
            OBJETIVO DEL ANÁLISIS
          </label>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <textarea
          className="w-full border border-sky-500/30 rounded-sm px-3 py-2 text-sm text-sky-200 bg-dark-bg/60 focus:outline-none focus:border-sky-400 focus:shadow-[0_0_8px_#0EA5E940] resize-none font-mono placeholder-sky-800 transition-all duration-200"
          rows={3}
          placeholder="EJEMPLO: Segmentar pacientes por perfil de laboratorio para identificar grupos de riesgo clínico..."
          value={objective}
          onChange={(e) => onObjectiveChange(e.target.value)}
        />
        {!hasObjective && (
          <p className="text-xs text-amber-400 mt-1 font-mono">⚠ DEFINA EL OBJETIVO ANTES DE CONTINUAR.</p>
        )}
      </div>

      {/* File upload */}
      <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-2">
        <div className="flex items-center gap-2 mb-3">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
          </svg>
          <h3 className="text-sm font-mono font-semibold text-sky-400 tracking-widest">CARGAR DATOS</h3>
        </div>
        <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-4" />
        <FileUpload onDataLoaded={onDataLoaded} />
        <div className="mt-4 flex items-center gap-2">
          <div className="flex-1 border-t border-sky-900/50" />
          <span className="text-xs text-sky-700 font-mono">O</span>
          <div className="flex-1 border-t border-sky-900/50" />
        </div>
        <button
          onClick={onUseSampleData}
          className="btn-secondary mt-3 w-full justify-center"
        >
          ◈ USAR DATOS CLÍNICOS DE PRUEBA (80 PACIENTES)
        </button>
      </div>

      {/* Column selector */}
      {hasData && columns && columns.length > 0 && (
        <div className="glass-card glass-card-hover rounded-sm p-5 shadow-card animate-fade-in stagger-3">
          <div className="flex items-center gap-2 mb-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-sky-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75.125V6.375m0 13.25c0 .621.504 1.125 1.125 1.125h.375m-1.5-14.375c0-.621.504-1.125 1.125-1.125h13.5c.621 0 1.125.504 1.125 1.125m0 0V15M6 6.375v9m0-9c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125m-12 0h12" />
            </svg>
            <h3 className="text-sm font-mono font-semibold text-sky-400 tracking-widest">
              SELECCIONAR COLUMNAS NUMÉRICAS PARA ANÁLISIS
            </h3>
          </div>
          <div className="w-full h-px bg-gradient-to-r from-sky-500/40 to-transparent mb-3" />
          <p className="text-xs text-sky-700 mb-3 font-mono">
            SELECCIONE AL MENOS 2 COLUMNAS. SE ENCONTRARON {columns.length} COLUMNAS NUMÉRICAS.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {columns.map((col) => (
              <label
                key={col}
                className={`flex items-center gap-2 p-2 rounded-sm border cursor-pointer transition-all duration-150 font-mono text-xs ${
                  selectedColumns && selectedColumns.includes(col)
                    ? 'border-sky-500/60 bg-sky-500/10 text-sky-400'
                    : 'border-sky-900/40 text-sky-600 hover:border-sky-500/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedColumns ? selectedColumns.includes(col) : false}
                  onChange={() => toggleColumn(col)}
                  className="accent-sky-400"
                />
                <span className="truncate">{col}</span>
              </label>
            ))}
          </div>
          {selectedCount < 2 && (
            <p className="text-xs text-amber-400 mt-2 font-mono">
              ⚠ SELECCIONE AL MENOS 2 COLUMNAS PARA CONTINUAR.
            </p>
          )}
        </div>
      )}

      {/* Continue button */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!canContinue}
          className="btn-primary"
          style={!canContinue ? { opacity: 0.4, cursor: 'not-allowed', transform: 'none', boxShadow: 'none' } : {}}
        >
          CONTINUAR AL ANÁLISIS →
        </button>
      </div>
    </div>
  );
}
