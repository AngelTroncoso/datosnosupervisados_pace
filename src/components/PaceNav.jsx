import React from 'react';

const PHASES = [
  { key: 'plan', label: 'Plan', letter: 'P', description: 'Definir objetivo y cargar datos' },
  { key: 'analyze', label: 'Analyze', letter: 'A', description: 'Estadísticas y outliers' },
  { key: 'construct', label: 'Construct', letter: 'C', description: 'Clustering y visualización' },
  { key: 'execute', label: 'Execute', letter: 'E', description: 'Hallazgos y exportar' },
];

const PHASE_ORDER = ['plan', 'analyze', 'construct', 'execute'];

export default function PaceNav({ currentPhase, onPhaseChange }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);

  return (
    <nav className="bg-white shadow-md px-4 py-3">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          {PHASES.map((phase, index) => {
            const isActive = phase.key === currentPhase;
            const isCompleted = PHASE_ORDER.indexOf(phase.key) < currentIndex;
            const isAccessible = PHASE_ORDER.indexOf(phase.key) <= currentIndex;

            return (
              <React.Fragment key={phase.key}>
                <button
                  onClick={() => isAccessible && onPhaseChange(phase.key)}
                  disabled={!isAccessible}
                  className={`flex flex-col items-center group transition-all duration-200 ${
                    isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-lg scale-110'
                        : isCompleted
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {isCompleted ? '✓' : phase.letter}
                  </div>
                  <span
                    className={`mt-1 text-xs font-semibold ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {phase.label}
                  </span>
                  <span className="hidden sm:block text-xs text-gray-400 mt-0.5 text-center max-w-24">
                    {phase.description}
                  </span>
                </button>

                {index < PHASES.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded transition-all duration-300 ${
                      PHASE_ORDER.indexOf(PHASES[index + 1].key) <= currentIndex
                        ? 'bg-green-400'
                        : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
