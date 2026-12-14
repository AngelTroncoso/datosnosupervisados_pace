import React from 'react';

const PHASES = [
  { key: 'plan', label: 'Plan', letter: 'P', description: 'Define objective & load data' },
  { key: 'analyze', label: 'Analyze', letter: 'A', description: 'Stats & outliers' },
  { key: 'construct', label: 'Construct', letter: 'C', description: 'Clustering & visualization' },
  { key: 'execute', label: 'Execute', letter: 'E', description: 'Findings & export' },
];

const PHASE_ORDER = ['plan', 'analyze', 'construct', 'execute'];

export default function PaceNav({ currentPhase, onPhaseChange }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);

  return (
    <nav className="bg-black/80 backdrop-blur-md border-b border-cyan-500/30 px-4 py-3">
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
                    isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-30'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-sm flex items-center justify-center font-bold text-lg font-orbitron transition-all duration-200 ${
                      isActive
                        ? 'bg-cyan-500/20 text-neon-cyan border border-cyan-400 glow-cyan scale-110'
                        : isCompleted
                        ? 'bg-neon-green/20 text-neon-green border border-neon-green/60'
                        : 'bg-dark-card text-cyan-900 border border-cyan-900/40'
                    }`}
                  >
                    {isCompleted ? '✓' : phase.letter}
                  </div>
                  <span
                    className={`mt-1 text-xs font-mono font-semibold tracking-wider ${
                      isActive
                        ? 'text-neon-cyan shadow-[0_4px_8px_#00FFFF40] border-b-2 border-cyan-400'
                        : isCompleted
                        ? 'text-neon-green'
                        : 'text-cyan-900'
                    }`}
                  >
                    {phase.label}
                  </span>
                  <span className="hidden sm:block text-xs text-cyan-700 mt-0.5 text-center max-w-24 font-mono">
                    {phase.description}
                  </span>
                </button>

                {index < PHASES.length - 1 && (
                  <div
                    className={`flex-1 h-px mx-2 transition-all duration-300 ${
                      PHASE_ORDER.indexOf(PHASES[index + 1].key) <= currentIndex
                        ? 'bg-neon-green/60'
                        : 'bg-cyan-900/40'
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
