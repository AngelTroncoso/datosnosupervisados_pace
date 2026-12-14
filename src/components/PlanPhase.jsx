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
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-orbitron font-bold text-neon-cyan mb-1 tracking-wider">
          ▸ PHASE: PLAN
        </h2>
        <p className="text-cyan-500/70 text-sm font-mono tracking-wider">
          DEFINE ANALYSIS OBJECTIVE AND LOAD YOUR DATASET
        </p>
      </div>

      {/* Objective */}
      <div className="glass-card rounded-sm p-5">
        <label className="block text-sm font-mono font-semibold text-cyan-400 mb-2 tracking-widest">
          ◈ ANALYSIS OBJECTIVE
        </label>
        <textarea
          className="w-full border border-cyan-500/30 rounded-sm px-3 py-2 text-sm text-cyan-200 bg-dark-bg/60 focus:outline-none focus:border-neon-cyan focus:shadow-[0_0_8px_#00FFFF40] resize-none font-mono placeholder-cyan-800 transition-all duration-200"
          rows={3}
          placeholder="EXAMPLE: Segment customers by purchase behavior to personalize marketing campaigns..."
          value={objective}
          onChange={(e) => onObjectiveChange(e.target.value)}
        />
        {!hasObjective && (
          <p className="text-xs text-amber-400 mt-1 font-mono">⚠ DEFINE OBJECTIVE BEFORE CONTINUING.</p>
        )}
      </div>

      {/* File upload */}
      <div className="glass-card rounded-sm p-5">
        <h3 className="text-sm font-mono font-semibold text-cyan-400 mb-3 tracking-widest">◈ LOAD DATA</h3>
        <FileUpload onDataLoaded={onDataLoaded} />
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 border-t border-cyan-900/50" />
          <span className="text-xs text-cyan-700 font-mono">OR</span>
          <div className="flex-1 border-t border-cyan-900/50" />
        </div>
        <button
          onClick={onUseSampleData}
          className="mt-3 w-full border border-cyan-500/40 text-cyan-400 px-4 py-2 rounded-sm text-sm font-mono font-medium hover:border-neon-cyan hover:text-neon-cyan hover:shadow-[0_0_10px_#00FFFF30] transition-all duration-200 tracking-widest"
        >
          ◈ USE SAMPLE DATA (FICTIONAL CUSTOMERS)
        </button>
      </div>

      {/* Column selector */}
      {hasData && columns && columns.length > 0 && (
        <div className="glass-card rounded-sm p-5">
          <h3 className="text-sm font-mono font-semibold text-cyan-400 mb-1 tracking-widest">
            ◈ SELECT NUMERIC COLUMNS FOR ANALYSIS
          </h3>
          <p className="text-xs text-cyan-700 mb-3 font-mono">
            SELECT AT LEAST 2 COLUMNS. FOUND {columns.length} NUMERIC COLUMNS.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {columns.map((col) => (
              <label
                key={col}
                className={`flex items-center gap-2 p-2 rounded-sm border cursor-pointer transition-all duration-150 font-mono text-xs ${
                  selectedColumns && selectedColumns.includes(col)
                    ? 'border-neon-cyan/60 bg-cyan-500/10 text-neon-cyan'
                    : 'border-cyan-900/40 text-cyan-600 hover:border-cyan-500/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedColumns ? selectedColumns.includes(col) : false}
                  onChange={() => toggleColumn(col)}
                  className="accent-cyan-400"
                />
                <span className="truncate">{col}</span>
              </label>
            ))}
          </div>
          {selectedCount < 2 && (
            <p className="text-xs text-amber-400 mt-2 font-mono">
              ⚠ SELECT AT LEAST 2 COLUMNS TO CONTINUE.
            </p>
          )}
        </div>
      )}

      {/* Continue button */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!canContinue}
          className={`px-6 py-3 rounded-sm font-mono font-semibold text-sm transition-all duration-200 tracking-widest ${
            canContinue
              ? 'bg-gradient-to-r from-cyan-500 to-electric-blue text-black hover:shadow-[0_0_15px_#00FFFF] shadow-md'
              : 'bg-dark-card text-cyan-900 border border-cyan-900/30 cursor-not-allowed'
          }`}
        >
          CONTINUE TO ANALYSIS →
        </button>
      </div>
    </div>
  );
}
