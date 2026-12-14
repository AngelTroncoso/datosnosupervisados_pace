import React, { useState } from 'react';
import Papa from 'papaparse';
import PaceNav from './components/PaceNav';
import PlanPhase from './components/PlanPhase';
import AnalyzePhase from './components/AnalyzePhase';
import ConstructPhase from './components/ConstructPhase';
import ExecutePhase from './components/ExecutePhase';

const PHASE_ORDER = ['plan', 'analyze', 'construct', 'execute'];

function PhaseProgressBar({ currentPhase }) {
  const currentIndex = PHASE_ORDER.indexOf(currentPhase);
  const labels = ['P', 'A', 'C', 'E'];

  return (
    <div className="flex items-center gap-0 w-full max-w-xs">
      {labels.map((label, i) => {
        const isCompleted = i < currentIndex;
        const isActive = i === currentIndex;
        return (
          <React.Fragment key={label}>
            <div
              className={`flex-1 h-1 transition-all duration-500 ${
                isCompleted
                  ? 'bg-cyan-400/60'
                  : isActive
                  ? 'bg-neon-cyan'
                  : 'bg-cyan-900/40'
              } ${isActive ? 'shadow-[0_0_6px_#00FFFF]' : ''}`}
            />
            <div
              className={`w-5 h-5 flex items-center justify-center rounded-sm text-xs font-mono font-bold transition-all duration-300 ${
                isCompleted
                  ? 'bg-cyan-400/20 text-cyan-400 border border-cyan-400/50'
                  : isActive
                  ? 'bg-neon-cyan text-black border border-neon-cyan shadow-[0_0_8px_#00FFFF]'
                  : 'bg-dark-card text-cyan-900 border border-cyan-900/30'
              }`}
            >
              {isCompleted ? '✓' : label}
            </div>
            {i < labels.length - 1 && (
              <div
                className={`flex-1 h-1 transition-all duration-500 ${
                  isCompleted
                    ? 'bg-cyan-400/60'
                    : 'bg-cyan-900/40'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function App() {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [objective, setObjective] = useState('');
  const [currentPhase, setCurrentPhase] = useState('plan');
  const [analysisResults, setAnalysisResults] = useState({});

  const handleDataLoaded = (newData, newColumns) => {
    setData(newData);
    setColumns(newColumns);
    setSelectedColumns(newColumns);
  };

  const handleUseSampleData = () => {
    fetch('/sample-data.csv')
      .then((res) => res.text())
      .then((text) => {
        Papa.parse(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (results) => {
            const parsed = results.data;
            const allKeys = parsed.length > 0 ? Object.keys(parsed[0]) : [];
            const numericCols = allKeys.filter((key) => {
              if (key.toLowerCase() === 'id') return false;
              const sample = parsed.slice(0, 20);
              const numCount = sample.filter(
                (row) =>
                  row[key] !== null &&
                  row[key] !== undefined &&
                  !isNaN(Number(row[key]))
              ).length;
              return numCount >= sample.length * 0.8;
            });
            setData(parsed);
            setColumns(numericCols);
            setSelectedColumns(numericCols);
          },
        });
      })
      .catch((err) => console.error('Error cargando datos de ejemplo:', err));
  };

  const handleAnalysisComplete = (results) => {
    setAnalysisResults((prev) => ({ ...prev, ...results }));
  };

  const handleClusteringComplete = (results) => {
    setAnalysisResults((prev) => ({ ...prev, ...results }));
  };

  const handleReset = () => {
    setData([]);
    setColumns([]);
    setSelectedColumns([]);
    setObjective('');
    setCurrentPhase('plan');
    setAnalysisResults({});
  };

  const goToPhase = (phase) => setCurrentPhase(phase);

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="bg-black/90 border-b border-cyan-500/30 shadow-lg backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <span
                className="text-3xl text-neon-cyan leading-none select-none"
                style={{ textShadow: '0 0 15px #00FFFF, 0 0 30px #00FFFF60' }}
              >
                ◈
              </span>
              <div>
                <h1 className="text-xl font-orbitron font-bold tracking-widest text-neon-cyan glow-cyan-sm">
                  PACE DATA ANALYSIS
                </h1>
                <p className="text-cyan-400/60 text-xs mt-0.5 font-mono tracking-wider">
                  UNSUPERVISED ANALYSIS · GOOGLE PACE METHODOLOGY
                </p>
              </div>
            </div>

            {/* Right side: status + progress */}
            <div className="flex items-center gap-6">
              <PhaseProgressBar currentPhase={currentPhase} />
              <div className="hidden sm:flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green" />
                </span>
                <span className="text-neon-green text-xs font-mono tracking-widest">SYSTEM ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Phase navigation */}
      <PaceNav currentPhase={currentPhase} onPhaseChange={goToPhase} />

      {/* Phase content */}
      <main>
        {currentPhase === 'plan' && (
          <PlanPhase
            key="plan"
            data={data}
            columns={columns}
            selectedColumns={selectedColumns}
            objective={objective}
            onColumnsChange={setSelectedColumns}
            onObjectiveChange={setObjective}
            onDataLoaded={handleDataLoaded}
            onUseSampleData={handleUseSampleData}
            onNext={() => setCurrentPhase('analyze')}
          />
        )}

        {currentPhase === 'analyze' && (
          <AnalyzePhase
            key="analyze"
            data={data}
            selectedColumns={selectedColumns}
            onAnalysisComplete={handleAnalysisComplete}
            onNext={() => setCurrentPhase('construct')}
          />
        )}

        {currentPhase === 'construct' && (
          <ConstructPhase
            key="construct"
            data={data}
            selectedColumns={selectedColumns}
            analysisResults={analysisResults}
            onClusteringComplete={handleClusteringComplete}
            onNext={() => setCurrentPhase('execute')}
          />
        )}

        {currentPhase === 'execute' && (
          <ExecutePhase
            key="execute"
            data={data}
            selectedColumns={selectedColumns}
            objective={objective}
            analysisResults={analysisResults}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}
