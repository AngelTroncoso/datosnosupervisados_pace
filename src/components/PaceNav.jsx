import React from 'react';

const PHASES = [
  {
    key: 'plan',
    label: 'Plan',
    letter: 'P',
    description: 'Define objective & load data',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
      </svg>
    ),
  },
  {
    key: 'analyze',
    label: 'Analyze',
    letter: 'A',
    description: 'Stats & outliers',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
  {
    key: 'construct',
    label: 'Construct',
    letter: 'C',
    description: 'Clustering & visualization',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    key: 'execute',
    label: 'Execute',
    letter: 'E',
    description: 'Findings & export',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
      </svg>
    ),
  },
];

const PHASE_ORDER = ['plan', 'analyze', 'construct', 'execute'];

function CheckIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
    </svg>
  );
}

export default function PaceNav({ currentPhase, onPhaseChange }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);

  return (
    <nav className="bg-black/80 backdrop-blur-md border-b border-cyan-500/30 px-4 py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {PHASES.map((phase, index) => {
            const isActive = phase.key === currentPhase;
            const isCompleted = PHASE_ORDER.indexOf(phase.key) < currentIndex;
            const isAccessible = PHASE_ORDER.indexOf(phase.key) <= currentIndex;
            const nextIsAccessible = index + 1 < PHASES.length && PHASE_ORDER.indexOf(PHASES[index + 1].key) <= currentIndex;

            return (
              <React.Fragment key={phase.key}>
                {/* Step */}
                <div className="relative group flex flex-col items-center">
                  {/* Step number */}
                  <span className="text-xs font-mono text-cyan-700 mb-1">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Icon button */}
                  <button
                    onClick={() => isAccessible && onPhaseChange(phase.key)}
                    disabled={!isAccessible}
                    className={`w-11 h-11 rounded-sm flex items-center justify-center transition-all duration-200 ${
                      isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-30'
                    } ${
                      isActive
                        ? 'bg-cyan-500/20 text-neon-cyan border-2 border-cyan-400 glow-cyan animate-pulse-cyan'
                        : isCompleted
                        ? 'bg-neon-green/20 text-neon-green border border-neon-green/60'
                        : 'bg-dark-card text-cyan-900 border border-cyan-900/40'
                    }`}
                  >
                    {isCompleted ? <CheckIcon /> : phase.icon}
                  </button>

                  {/* Label */}
                  <span
                    className={`mt-1 text-xs font-mono font-semibold tracking-wider transition-all duration-200 ${
                      isActive
                        ? 'text-neon-cyan'
                        : isCompleted
                        ? 'text-neon-green'
                        : 'text-cyan-900'
                    } ${!isActive ? 'hidden sm:block' : 'block'}`}
                  >
                    {phase.label}
                  </span>

                  {/* Description on sm+ */}
                  <span className="hidden sm:block text-xs text-cyan-700 mt-0.5 text-center max-w-24 font-mono leading-tight">
                    {phase.description}
                  </span>

                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                    <div className="bg-dark-card border border-cyan-500/50 rounded-sm px-3 py-2 text-xs font-mono text-cyan-300 whitespace-nowrap shadow-card">
                      <span className="text-neon-cyan font-bold">{phase.label.toUpperCase()}</span>
                      <span className="text-cyan-600 mx-1">·</span>
                      {phase.description}
                    </div>
                  </div>
                </div>

                {/* Connector line */}
                {index < PHASES.length - 1 && (
                  <div className="flex-1 h-px mx-2 overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        background: nextIsAccessible
                          ? 'linear-gradient(90deg, #39FF14, #00FFFF)'
                          : isCompleted
                          ? 'linear-gradient(90deg, #39FF14, #22d3ee)'
                          : '#1a2a2a',
                        opacity: nextIsAccessible || isCompleted ? 0.7 : 0.3,
                      }}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
